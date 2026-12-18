import { useMemo } from 'react'
import { FiClock, FiEdit, FiUser, FiXSquare } from 'react-icons/fi'
import { logistaTheme } from '../logistaTheme'
import { formatCurrency, formatDateTime } from '../vendas/helpers'
import type { AmortizationRecord, SaleRecord } from '../vendas/types'

type SaleEditLog = {
  logId: string
  saleId: string
  editedBy: string
  editedByName?: string | null
  editedAt: number
  before: Partial<SaleRecord>
  after: Partial<SaleRecord>
}

type AmortizationEditLog = {
  logId: string
  amortizationId: string
  editedBy: string
  editedByName?: string | null
  editedAt: number
  before: Partial<AmortizationRecord>
  after: Partial<AmortizationRecord>
}

type EditLog = SaleEditLog | AmortizationEditLog

type ClienteHistoricoEdicoesProps = {
  open: boolean
  entityType: 'sale' | 'amortization'
  entityId: string | null
  entityLabel: string
  logs: EditLog[]
  isMobile: boolean
  onClose: () => void
}

const formatValue = (value: unknown) => {
  if (value === null || value === undefined) return '—'
  if (typeof value === 'number') {
    if (Number.isInteger(value)) return String(value)
    return formatCurrency(value)
  }
  if (typeof value === 'string') return value
  if (typeof value === 'boolean') return value ? 'Sim' : 'Não'
  if (Array.isArray(value)) return `${value.length} item(ns)`
  return JSON.stringify(value)
}

const getChangedFields = (before: Record<string, unknown>, after: Record<string, unknown>) => {
  const fields = new Set<string>([...Object.keys(before), ...Object.keys(after)])
  const ignored = new Set(['updatedAt', 'lastEditedBy'])
  const changes: { field: string; before: unknown; after: unknown }[] = []
  for (const field of fields) {
    if (ignored.has(field)) continue
    const b = before[field]
    const a = after[field]
    if (JSON.stringify(b) !== JSON.stringify(a)) {
      changes.push({ field, before: b, after: a })
    }
  }
  return changes
}

export default function ClienteHistoricoEdicoes({
  open,
  entityType,
  entityId,
  entityLabel,
  logs,
  isMobile,
  onClose,
}: ClienteHistoricoEdicoesProps) {
  const sortedLogs = useMemo(() => {
    return [...logs].sort((a, b) => Number(b.editedAt || 0) - Number(a.editedAt || 0))
  }, [logs])

  if (!open || !entityId) return null

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Histórico de edições"
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0,0,0,0.55)',
        zIndex: 140,
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        padding: isMobile ? 8 : 24,
        overflowY: 'auto',
      }}
    >
      <div
        style={{
          background: logistaTheme.colors.surface,
          borderRadius: 20,
          width: '100%',
          maxWidth: 820,
          padding: isMobile ? 16 : 28,
          display: 'grid',
          gap: 20,
          margin: 'auto 0',
          boxShadow: '0 24px 60px rgba(0,0,0,0.3)',
        }}
      >
        <header
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            gap: 12,
            flexWrap: 'wrap',
          }}
        >
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 6 }}>
              <FiEdit size={20} color={logistaTheme.colors.accentDark} />
              <h2 style={{ margin: 0, fontSize: 22 }}>Histórico de edições</h2>
            </div>
            <div style={{ color: logistaTheme.colors.textMuted, fontSize: 14 }}>
              {entityType === 'sale' ? 'Venda' : 'Pagamento'}:{' '}
              <strong style={{ color: logistaTheme.colors.text }}>{entityLabel}</strong>
            </div>
            <div style={{ color: logistaTheme.colors.textMuted, fontSize: 13, marginTop: 2 }}>
              ID: <span style={{ fontFamily: 'monospace' }}>{entityId}</span> •{' '}
              {sortedLogs.length} edição(ões) registrada(s)
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar histórico de edições"
            style={{
              border: `1px solid ${logistaTheme.colors.borderStrong}`,
              background: logistaTheme.colors.surface,
              color: logistaTheme.colors.text,
              padding: 12,
              borderRadius: 12,
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <FiXSquare size={18} color= {logistaTheme.colors.textMuted} />
          </button>
        </header>

        {sortedLogs.length === 0 ? (
          <div
            style={{
              padding: 24,
              borderRadius: 12,
              border: `1px dashed ${logistaTheme.colors.border}`,
              color: logistaTheme.colors.textMuted,
              textAlign: 'center',
            }}
          >
            Nenhuma edição registrada para este {entityType === 'sale' ? 'venda' : 'pagamento'}.
          </div>
        ) : (
          <div style={{ display: 'grid', gap: 14 }}>
            {sortedLogs.map((log, index) => {
              const changes = getChangedFields(
                (log.before as Record<string, unknown>) || {},
                (log.after as Record<string, unknown>) || {},
              )
              const isLatest = index === 0
              return (
                <div
                  key={log.logId}
                  style={{
                    padding: 16,
                    borderRadius: 14,
                    border: `1px solid ${isLatest ? logistaTheme.colors.accentBorder : logistaTheme.colors.border}`,
                    background: isLatest ? logistaTheme.colors.accentSoft : logistaTheme.colors.surfaceAlt,
                    display: 'grid',
                    gap: 12,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      gap: 10,
                      flexWrap: 'wrap',
                      alignItems: 'center',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                      {isLatest ? (
                        <span
                          style={{
                            padding: '2px 8px',
                            borderRadius: 999,
                            fontSize: 11,
                            fontWeight: 700,
                            background: logistaTheme.colors.accent,
                            color: logistaTheme.colors.surface,
                          }}
                        >
                          Mais recente
                        </span>
                      ) : null}
                      <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
                        <FiClock size={12} color={logistaTheme.colors.textMuted} />
                        {formatDateTime(log.editedAt)}
                      </span>
                    </div>
                    <div
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 6,
                        fontSize: 13,
                        color: logistaTheme.colors.textMuted,
                      }}
                    >
                      <FiUser size={12} />
                      <strong style={{ color: logistaTheme.colors.text }}>
                        {log.editedByName || log.editedBy}
                      </strong>
                    </div>
                  </div>

                  {changes.length === 0 ? (
                    <div style={{ fontSize: 13, color: logistaTheme.colors.textMuted }}>
                      Sem alterações de campos detectadas.
                    </div>
                  ) : (
                    <div style={{ display: 'grid', gap: 8 }}>
                      {changes.map((c) => (
                        <div
                          key={c.field}
                          style={{
                            display: 'grid',
                            gridTemplateColumns: isMobile ? '1fr' : '160px 1fr 1fr',
                            gap: 8,
                            alignItems: 'start',
                            fontSize: 13,
                          }}
                        >
                          <div
                            style={{
                              fontWeight: 700,
                              color: logistaTheme.colors.text,
                              textTransform: 'capitalize',
                            }}
                          >
                            {c.field}
                          </div>
                          <div
                            style={{
                              padding: '6px 10px',
                              borderRadius: 8,
                              background: logistaTheme.colors.surface,
                              border: `1px solid ${logistaTheme.colors.border}`,
                              color: logistaTheme.colors.errorText,
                              textDecoration: 'line-through',
                              wordBreak: 'break-word',
                            }}
                          >
                            {formatValue(c.before)}
                          </div>
                          <div
                            style={{
                              padding: '6px 10px',
                              borderRadius: 8,
                              background: logistaTheme.colors.successBackground,
                              border: `1px solid ${logistaTheme.colors.successBorder}`,
                              color: logistaTheme.colors.successText,
                              fontWeight: 600,
                              wordBreak: 'break-word',
                            }}
                          >
                            {formatValue(c.after)}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
