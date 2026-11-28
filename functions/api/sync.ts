import {
  isAuthorized,
  MAX_SYNC_BODY_BYTES,
  unauthorizedResponse,
  type PagesEnv,
} from '../_lib/auth.js';
import { readJsonObject } from '../_lib/request.js';

interface GameyaSyncPayment {
  id?: string;
  amount?: number;
  method?: string;
  ref?: string;
  dateIso?: string;
}

interface GameyaSyncMember {
  id?: string;
  name?: string;
  phone?: string;
  planType?: string;
  turnMonth?: number;
  totalTarget?: number;
  downPayment?: number;
  installmentCount?: number;
  totalPaid?: number;
  startDateIso?: string;
  payments?: GameyaSyncPayment[];
}

export async function onRequestGet(context: { request: Request; env: PagesEnv }): Promise<Response> {
  const { request, env } = context;

  if (!isAuthorized(request, env)) {
    return unauthorizedResponse();
  }

  if (!env.DB) {
    return Response.json({ mode: 'local-only', synced: false });
  }

  const url = new URL(request.url);
  const groupId = url.searchParams.get('groupId')?.trim();
  if (!groupId || groupId.length > 120) {
    return Response.json({ error: 'Missing or invalid groupId query parameter' }, { status: 400 });
  }

  const row = await env.DB.prepare(
    'SELECT id, trip_code, trip_title, stage, payload_json, version, updated_at FROM group_workspaces WHERE id = ?'
  )
    .bind(groupId)
    .first<{ id: string; payload_json: string; updated_at: string; version?: number }>();

  if (!row) {
    return Response.json({ mode: 'd1', found: false });
  }

  return Response.json({
    mode: 'd1',
    found: true,
    version: row.version,
    updatedAt: row.updated_at,
    workspace: JSON.parse(row.payload_json),
  });
}

export async function onRequestPost(context: { request: Request; env: PagesEnv }): Promise<Response> {
  const { request, env } = context;

  if (!isAuthorized(request, env)) {
    return unauthorizedResponse();
  }

  if (!env.DB) {
    return Response.json({ mode: 'local-only', synced: false });
  }

  const parsed = await readJsonObject<{
    groupId?: string;
    expectedVersion?: number;
    forceOverwrite?: boolean;
    workspace?: {
      settings?: { tripCode?: string; tripTitle?: string; status?: string };
      gameya?: GameyaSyncMember[];
    };
    updatedAt?: string;
  }>(request, MAX_SYNC_BODY_BYTES);
  if (parsed.error) return parsed.error;
  const body = parsed.value;

  const groupId = typeof body?.groupId === 'string' ? body.groupId.trim() : '';
  if (!groupId || groupId.length > 120 || !body.workspace || typeof body.workspace !== 'object' || Array.isArray(body.workspace)) {
    return Response.json({ error: 'Missing or invalid groupId or workspace' }, { status: 400 });
  }

  const serialized = JSON.stringify(body.workspace);
  if (serialized.length > MAX_SYNC_BODY_BYTES) {
    return Response.json({ error: 'Serialized workspace too large' }, { status: 413 });
  }

  const expectedVersion = body.expectedVersion;
  if (!Number.isSafeInteger(expectedVersion) || (expectedVersion as number) < 0) {
    return Response.json({ error: 'A non-negative expectedVersion is required' }, { status: 400 });
  }

  const settings = body.workspace.settings || {};
  const nowIso = body.updatedAt || new Date().toISOString();

  // Compare-and-swap in one statement; concurrent writers cannot both succeed.
  const saved = await env.DB.prepare(
    `INSERT INTO group_workspaces (id, trip_code, trip_title, stage, payload_json, updated_at, version)
     VALUES (?, ?, ?, ?, ?, ?, 1)
     ON CONFLICT(id) DO UPDATE SET
       trip_code = excluded.trip_code,
       trip_title = excluded.trip_title,
       stage = excluded.stage,
       payload_json = excluded.payload_json,
       updated_at = excluded.updated_at,
       version = group_workspaces.version + 1
     WHERE group_workspaces.version = ?
     RETURNING version`
  )
    .bind(
      groupId,
      String(settings.tripCode || '#UMR').slice(0, 32),
      String(settings.tripTitle || 'فوج عمرة').slice(0, 140),
      String(settings.status || 'IN_MAKKAH').slice(0, 40),
      serialized,
      nowIso,
      expectedVersion
    )
    .first<{ version: number }>();

  if (!saved) {
    const existing = await env.DB.prepare('SELECT version, updated_at FROM group_workspaces WHERE id = ?')
      .bind(groupId).first<{ version: number; updated_at: string }>();
    return Response.json({ mode: 'd1', error: 'version_conflict', serverVersion: existing?.version, updatedAt: existing?.updated_at }, { status: 409 });
  }
  const nextVersion = saved.version;

  try {
    const members = Array.isArray(body.workspace.gameya) ? body.workspace.gameya : [];
    for (const member of members) {
      if (!member.id) continue;
      await env.DB.prepare(
        `INSERT INTO gameya_plans (
          id, group_id, member_name, phone, plan_type, turn_month,
          total_target_minor, down_payment_minor, installment_count, total_paid_minor, start_date, updated_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          member_name = excluded.member_name,
          phone = excluded.phone,
          plan_type = excluded.plan_type,
          turn_month = excluded.turn_month,
          total_target_minor = excluded.total_target_minor,
          down_payment_minor = excluded.down_payment_minor,
          installment_count = excluded.installment_count,
          total_paid_minor = excluded.total_paid_minor,
          start_date = excluded.start_date,
          updated_at = excluded.updated_at`
      )
        .bind(
          String(member.id).slice(0, 100),
          groupId,
          String(member.name || 'مشترك').slice(0, 140),
          String(member.phone || '').slice(0, 40),
          String(member.planType || 'DIRECT_INSTALLMENT').slice(0, 40),
          Math.max(1, Math.round(Number(member.turnMonth) || 1)),
          Math.max(0, Math.round((Number(member.totalTarget) || 0) * 100)),
          Math.max(0, Math.round((Number(member.downPayment) || 0) * 100)),
          Math.max(1, Math.round(Number(member.installmentCount) || 1)),
          Math.max(0, Math.round((Number(member.totalPaid) || 0) * 100)),
          String(member.startDateIso || nowIso.slice(0, 10)).slice(0, 20),
          nowIso
        )
        .run();

      const payments = Array.isArray(member.payments) ? member.payments : [];
      for (const p of payments) {
        if (!p.id || (Number(p.amount) || 0) <= 0) continue;
        await env.DB.prepare(
          `INSERT OR IGNORE INTO payment_ledger (
            id, plan_id, group_id, amount_minor, method, transaction_ref, paid_date, entry_type, created_at
          ) VALUES (?, ?, ?, ?, ?, ?, ?, 'PAYMENT', ?)`
        )
          .bind(
            String(p.id).slice(0, 100),
            String(member.id).slice(0, 100),
            groupId,
            Math.max(1, Math.round((Number(p.amount) || 0) * 100)),
            String(p.method || 'CASH').slice(0, 40),
            p.ref ? String(p.ref).slice(0, 80) : null,
            String(p.dateIso || nowIso.slice(0, 10)).slice(0, 20),
            nowIso
          )
          .run();
      }
    }
  } catch {
    // Normalized ledger writes are skipped cleanly if migration 0002 has not been applied yet
  }

  return Response.json({ mode: 'd1', synced: true, version: nextVersion, updatedAt: nowIso });
}
