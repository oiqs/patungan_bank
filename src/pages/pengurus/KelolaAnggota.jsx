import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Search,
  Check,
  MoreVertical,
  Banknote,
  UserCheck,
  UserX,
  UserPlus,
  X,
} from 'lucide-react'
import Card from '../../components/Card'
import Button from '../../components/Button'
import Modal from '../../components/Modal'
import RoleGuard from '../../components/RoleGuard'
import { useBankStore } from '../../store/useBankStore'
import { useI18n } from '../../lib/i18n'

const peranColor = {
  Ketua: 'bg-[var(--accent-soft)] text-[var(--accent-ink)]',
  Bendahara: 'bg-[var(--brand-soft)] text-[var(--brand-ink)]',
  Sekretaris: 'bg-[var(--bg-subtle)] text-[var(--text-primary)]',
  Anggota: 'bg-[var(--brand-soft)] text-[var(--brand-ink)]',
}

export default function KelolaAnggota() {
  const navigate = useNavigate()
  const { currentUser, anggotaList = [], toggleAnggotaAktif, tambahAnggota } = useBankStore()
  const { t, trRole } = useI18n()
  const canRecordCash = ['Bendahara', 'Ketua'].includes(currentUser?.peran)

  const filters = [
    { key: 'Semua', label: t('members.filterAll') },
    { key: 'Aktif', label: t('members.filterActive') },
    { key: 'Nonaktif', label: t('members.filterInactive') },
    { key: 'Pengurus', label: t('members.filterAdmin') },
  ]

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('Semua')
  const [menuOpen, setMenuOpen] = useState(null)
  const [modalTambah, setModalTambah] = useState(false)

  const [namaBaru, setNamaBaru] = useState('')
  const [noHpBaru, setNoHpBaru] = useState('')
  const [peranBaru, setPeranBaru] = useState('Anggota')

  const listWarga = anggotaList || []
  const filtered = listWarga.filter(a => {
    const matchSearch = (a.nama || '').toLowerCase().includes(search.toLowerCase()) || (a.noHp || '').includes(search)
    if (filter === 'Aktif') return matchSearch && a.aktif
    if (filter === 'Nonaktif') return matchSearch && !a.aktif
    if (filter === 'Pengurus') return matchSearch && ['Ketua', 'Bendahara', 'Sekretaris'].includes(a.peran)
    return matchSearch
  })

  const handleSimpanAnggota = (e) => {
    e.preventDefault()
    if (!namaBaru.trim()) return

    tambahAnggota({
      nama: namaBaru,
      noHp: noHpBaru || '0812-xxxx-xxxx',
      peran: peranBaru,
    })

    setNamaBaru('')
    setNoHpBaru('')
    setModalTambah(false)
  }

  return (
    <RoleGuard allowedRoles={['Ketua', 'Bendahara', 'Sekretaris']} title={t('members.title')}>
    <div className="no-scrollbar overflow-y-auto min-h-screen bg-[var(--bg-canvas)] flex flex-col pt-12 pb-24">
      {/* Header */}
      <div className="bg-[var(--bg-surface)] px-5 py-3 border-b border-[var(--border-subtle)] flex flex-col gap-3 sticky top-0 z-10">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            aria-label={t('common.back')}
            title={t('common.back')}
            className="w-11 h-11 -ml-2 rounded-xl flex items-center justify-center text-[var(--brand-ink)] hover:bg-[var(--bg-subtle)] active:scale-95 transition-colors"
          >
            <ArrowLeft aria-hidden="true" className="w-5 h-5 stroke-[2]" />
          </button>
          <h1 className="text-[var(--text-primary)] font-bold text-base flex-1">{t('members.title')}</h1>
          <span className="font-num text-xs bg-[var(--brand-soft)] text-[var(--brand-ink)] font-bold px-2.5 py-1 rounded-lg">
            {t('members.count', { count: listWarga.length })}
          </span>
        </div>

        {/* Search */}
        <div className="flex items-center gap-2 bg-[var(--bg-subtle)] border border-[var(--border-subtle)] rounded-xl px-3 py-1.5 focus-within:border-[var(--brand)]">
          <Search aria-hidden="true" className="w-4 h-4 text-[var(--text-muted)] stroke-[2]" />
          <label htmlFor="members-search-input" className="sr-only">
            {t('members.searchPlaceholder')}
          </label>
          <input
            id="members-search-input"
            type="text"
            placeholder={t('members.searchPlaceholder')}
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="flex-1 min-h-[36px] bg-transparent text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)]"
          />
        </div>
      </div>

      {/* Filter Chips */}
      <div className="bg-[var(--bg-surface)] px-5 py-2.5 flex gap-2 border-b border-[var(--border-subtle)] overflow-x-auto no-scrollbar">
        {filters.map(f => (
          <button
            key={f.key}
            type="button"
            onClick={() => setFilter(f.key)}
            className={`flex-shrink-0 min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-colors ${
              filter === f.key
                ? 'bg-[var(--brand)] text-white'
                : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] border border-[var(--border-subtle)]'
            }`}
          >
            {f.label}
          </button>
        ))}
      </div>

      {/* List */}
      <div className="flex-1 px-4 py-4 flex flex-col gap-2.5">
        {filtered.map((a) => (
          <Card key={a.id} className="flex items-center gap-3 p-3.5 relative">
            <div className="w-10 h-10 rounded-xl bg-[var(--brand-soft)] flex items-center justify-center text-sm font-bold text-[var(--brand-ink)] flex-shrink-0">
              {a.nama.charAt(0)}
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <p className="text-xs font-bold text-[var(--text-primary)] truncate">{a.nama}</p>
                <span className={`text-[10px] font-bold px-2 py-0.5 rounded-md flex-shrink-0 ${peranColor[a.peran] || 'bg-[var(--bg-subtle)] text-[var(--text-secondary)]'}`}>
                  {trRole(a.peran)}
                </span>
              </div>
              <div className="font-num flex items-center gap-2 mt-0.5 text-[11px] text-[var(--text-muted)]">
                <span>{a.noHp}</span>
                <span>·</span>
                <span className={`font-semibold flex items-center gap-1 ${a.statusIuran === 'lunas' ? 'text-[var(--brand-ink)]' : 'text-[var(--danger-ink)]'}`}>
                  {a.statusIuran === 'lunas' ? (
                    <>
                      <Check aria-hidden="true" className="w-3 h-3 stroke-[2.5]" />
                      <span>{t('members.duesPaid')}</span>
                    </>
                  ) : (
                    t('members.duesUnpaid')
                  )}
                </span>
              </div>
            </div>

            {/* Menu */}
            <div className="relative">
              <button
                type="button"
                aria-label={`Menu ${a.nama}`}
                aria-expanded={menuOpen === a.id}
                onClick={() => setMenuOpen(menuOpen === a.id ? null : a.id)}
                className="w-11 h-11 flex items-center justify-center rounded-xl hover:bg-[var(--bg-subtle)] text-[var(--text-secondary)] active:scale-95"
              >
                <MoreVertical aria-hidden="true" className="w-4 h-4 stroke-[2]" />
              </button>
              {menuOpen === a.id && (
                <div
                  className="absolute right-0 top-11 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-xl shadow-lg z-20 w-48 overflow-hidden py-1 animate-scale-up"
                  onMouseLeave={() => setMenuOpen(null)}
                >
                  {canRecordCash && (
                    <button
                      type="button"
                      onClick={() => {
                        setMenuOpen(null)
                        navigate('/pengurus/bantuan-tunai')
                      }}
                      className="w-full min-h-[44px] text-left px-4 py-2.5 text-xs text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] font-semibold flex items-center gap-2"
                    >
                      <Banknote aria-hidden="true" className="w-4 h-4 text-[var(--brand-ink)] stroke-[2]" />
                      <span>{t('members.recordCash')}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      toggleAnggotaAktif(a.id)
                      setMenuOpen(null)
                    }}
                    className="w-full min-h-[44px] text-left px-4 py-2.5 text-xs text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] flex items-center gap-2"
                  >
                    {a.aktif ? (
                      <>
                        <UserX aria-hidden="true" className="w-4 h-4 text-[var(--danger-ink)] stroke-[2]" />
                        <span>{t('members.deactivate')}</span>
                      </>
                    ) : (
                      <>
                        <UserCheck aria-hidden="true" className="w-4 h-4 text-[var(--brand-ink)] stroke-[2]" />
                        <span>{t('members.activate')}</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          </Card>
        ))}

        {filtered.length === 0 && (
          <div className="flex flex-col items-center py-12 gap-2 text-center">
            <Search aria-hidden="true" className="w-12 h-12 text-[var(--text-muted)] opacity-50 stroke-[1.5]" />
            <p className="text-xs text-[var(--text-secondary)]">{t('members.notFound')}</p>
          </div>
        )}
      </div>

      {/* FAB Tambah Anggota */}
      <button
        type="button"
        onClick={() => setModalTambah(true)}
        className="fixed bottom-24 right-5 z-40 min-h-[48px] bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white px-5 rounded-xl shadow-[var(--shadow-float)] flex items-center gap-2 font-bold text-xs active:scale-95 transition-colors"
      >
        <UserPlus aria-hidden="true" className="w-4 h-4 stroke-[2]" />
        <span>{t('members.addFab')}</span>
      </button>

      {/* MODAL TAMBAH ANGGOTA */}
      <Modal
        isOpen={modalTambah}
        onClose={() => setModalTambah(false)}
        labelledBy="modal-tambah-anggota-title"
      >
        <div className="flex items-center justify-between">
          <h3 id="modal-tambah-anggota-title" className="font-bold text-base text-[var(--text-primary)]">
            {t('members.modalTitle')}
          </h3>
          <button
            type="button"
            onClick={() => setModalTambah(false)}
            aria-label={t('common.close')}
            className="w-11 h-11 rounded-xl bg-[var(--bg-subtle)] hover:bg-[var(--bg-subtle-hover)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors"
          >
            <X aria-hidden="true" className="w-4 h-4 stroke-[2]" />
          </button>
        </div>

        <form onSubmit={handleSimpanAnggota} className="space-y-3">
          <div>
            <label htmlFor="member-add-name" className="text-xs text-[var(--text-secondary)] font-semibold block mb-1">
              {t('members.nameLabel')}
            </label>
            <input
              id="member-add-name"
              type="text"
              placeholder={t('members.namePlaceholder')}
              value={namaBaru}
              onChange={e => setNamaBaru(e.target.value)}
              className="w-full min-h-[44px] border border-[var(--border-subtle)] rounded-xl px-4 py-2.5 text-xs bg-[var(--bg-subtle)] text-[var(--text-primary)] focus:border-[var(--brand)]"
              required
            />
          </div>

          <div>
            <label htmlFor="member-add-phone" className="text-xs text-[var(--text-secondary)] font-semibold block mb-1">
              {t('members.phoneLabel')}
            </label>
            <input
              id="member-add-phone"
              type="text"
              placeholder="0812-xxxx-xxxx"
              value={noHpBaru}
              onChange={e => setNoHpBaru(e.target.value)}
              className="font-num w-full min-h-[44px] border border-[var(--border-subtle)] rounded-xl px-4 py-2.5 text-xs bg-[var(--bg-subtle)] text-[var(--text-primary)] focus:border-[var(--brand)]"
            />
          </div>

          <div>
            <label htmlFor="member-add-role" className="text-xs text-[var(--text-secondary)] font-semibold block mb-1">
              {t('members.roleLabel')}
            </label>
            <select
              id="member-add-role"
              value={peranBaru}
              onChange={e => setPeranBaru(e.target.value)}
              className="w-full min-h-[44px] border border-[var(--border-subtle)] rounded-xl px-4 py-2.5 text-xs bg-[var(--bg-subtle)] text-[var(--text-primary)] focus:border-[var(--brand)]"
            >
              <option value="Anggota">{t('members.roleMember')}</option>
              <option value="Sekretaris">{t('members.roleSecretary')}</option>
              <option value="Bendahara">{t('members.roleTreasurer')}</option>
              <option value="Ketua">{t('members.roleChair')}</option>
            </select>
          </div>

          <div className="flex gap-2 pt-2">
            <Button type="button" variant="outline" full onClick={() => setModalTambah(false)}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" variant="primary" full>
              {t('members.saveBtn')}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
    </RoleGuard>
  )
}
