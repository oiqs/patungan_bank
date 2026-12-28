import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  ArrowLeft,
  Search,
  Check,
  AlertCircle,
  MoreVertical,
  Banknote,
  UserCheck,
  UserX,
  UserPlus,
  X,
  Phone,
  CheckCircle2,
} from 'lucide-react'
import Card from '../../components/Card'
import Button from '../../components/Button'
import Modal from '../../components/Modal'
import RoleGuard from '../../components/RoleGuard'
import { useBankStore } from '../../store/useBankStore'
import { useI18n } from '../../lib/i18n'

const peranBadgeStyle = {
  Ketua: 'bg-[var(--accent-soft)] text-[var(--accent-ink)] border border-[var(--accent-border)]',
  Bendahara: 'bg-[var(--brand-soft)] text-[var(--brand-ink)] border border-[var(--brand)]/20',
  Sekretaris: 'bg-[var(--brand-soft)] text-[var(--brand-ink)] border border-[var(--brand)]/20',
  Anggota: 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] border border-[var(--border-subtle)]',
}

const avatarStyle = {
  Ketua: 'bg-[var(--accent-soft)] text-[var(--accent-ink)] border border-[var(--accent-border)]',
  Bendahara: 'bg-[var(--brand-soft)] text-[var(--brand-ink)] border border-[var(--brand)]/20',
  Sekretaris: 'bg-[var(--brand-soft)] text-[var(--brand-ink)] border border-[var(--brand)]/20',
  Anggota: 'bg-[var(--bg-subtle)] text-[var(--text-primary)] border border-[var(--border-subtle)]',
}

function getInitials(nama = '') {
  const cleaned = nama
    .replace(/^(H\.|Hj\.|Pak|Bu|Bpk\.|Ibu)\s+/i, '')
    .replace(/,.*$/, '')
    .trim()
  const parts = cleaned.split(/\s+/).filter(Boolean)
  if (parts.length === 0) return '?'
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
  return (parts[0][0] + parts[1][0]).toUpperCase()
}

export default function KelolaAnggota() {
  const navigate = useNavigate()
  const { currentUser, anggotaList = [], toggleAnggotaAktif, tambahAnggota } = useBankStore()
  const { isEn, t, trRole } = useI18n()
  const canRecordCash = ['Bendahara', 'Ketua'].includes(currentUser?.peran)
  const isKetua = currentUser?.peran === 'Ketua'

  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('Semua')
  const [menuOpen, setMenuOpen] = useState(null)
  const [modalTambah, setModalTambah] = useState(false)
  const [toastMsg, setToastMsg] = useState('')

  const [namaBaru, setNamaBaru] = useState('')
  const [noHpBaru, setNoHpBaru] = useState('')
  const [peranBaru, setPeranBaru] = useState('Anggota')

  const menuContainerRef = useRef(null)

  useEffect(() => {
    if (!menuOpen) return
    const handleOutside = (e) => {
      if (menuContainerRef.current && !menuContainerRef.current.contains(e.target)) {
        setMenuOpen(null)
      }
    }
    const handleEsc = (e) => {
      if (e.key === 'Escape') setMenuOpen(null)
    }
    document.addEventListener('mousedown', handleOutside)
    document.addEventListener('keydown', handleEsc)
    return () => {
      document.removeEventListener('mousedown', handleOutside)
      document.removeEventListener('keydown', handleEsc)
    }
  }, [menuOpen])

  const showToast = (msg) => {
    setToastMsg(msg)
    setTimeout(() => setToastMsg(''), 2400)
  }

  const listWarga = anggotaList || []
  const aktifCount = listWarga.filter((a) => a.aktif).length
  const nonaktifCount = listWarga.length - aktifCount
  const pengurusCount = listWarga.filter((a) => ['Ketua', 'Bendahara', 'Sekretaris'].includes(a.peran)).length
  const lunasCount = listWarga.filter((a) => a.statusIuran === 'lunas').length
  const belumLunasCount = listWarga.length - lunasCount

  const filters = [
    { key: 'Semua', label: t('members.filterAll'), count: listWarga.length },
    { key: 'Aktif', label: t('members.filterActive'), count: aktifCount },
    { key: 'Nonaktif', label: t('members.filterInactive'), count: nonaktifCount },
    { key: 'Pengurus', label: t('members.filterAdmin'), count: pengurusCount },
  ]

  const filtered = listWarga.filter((a) => {
    const q = search.trim().toLowerCase()
    const matchSearch =
      !q ||
      (a.nama || '').toLowerCase().includes(q) ||
      (a.noHp || '').toLowerCase().includes(q) ||
      (a.peran || '').toLowerCase().includes(q)
    if (filter === 'Aktif') return matchSearch && a.aktif
    if (filter === 'Nonaktif') return matchSearch && !a.aktif
    if (filter === 'Pengurus') return matchSearch && ['Ketua', 'Bendahara', 'Sekretaris'].includes(a.peran)
    return matchSearch
  })

  const closeModalTambah = () => {
    setModalTambah(false)
    setNamaBaru('')
    setNoHpBaru('')
    setPeranBaru('Anggota')
  }

  const handleSimpanAnggota = (e) => {
    e.preventDefault()
    if (!namaBaru.trim()) return

    const res = tambahAnggota({
      nama: namaBaru.trim(),
      noHp: noHpBaru.trim() || '-',
      peran: peranBaru,
    })

    if (res && res.success === false) {
      showToast(res.message)
      return
    }

    closeModalTambah()
    showToast(isEn ? 'New member added successfully' : 'Anggota baru berhasil ditambahkan')
  }

  const handleToggleStatus = (anggota) => {
    const res = toggleAnggotaAktif(anggota.id)
    setMenuOpen(null)
    if (res && res.success === false) {
      showToast(res.message)
      return
    }
    showToast(
      anggota.aktif
        ? (isEn ? `${anggota.nama} deactivated` : `${anggota.nama} dinonaktifkan`)
        : (isEn ? `${anggota.nama} activated` : `${anggota.nama} diaktifkan kembali`),
    )
  }

  return (
    <RoleGuard allowedRoles={['Ketua', 'Bendahara', 'Sekretaris']} title={t('members.title')}>
      <div className="no-scrollbar overflow-y-auto min-h-screen bg-[var(--bg-canvas)] flex flex-col pb-24">
        {/* ── STICKY HEADER & SEARCH ── */}
        <div className="bg-[var(--bg-surface)] pt-12 pb-3 px-4 border-b border-[var(--border-subtle)] sticky top-0 z-20 space-y-3">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => navigate(-1)}
              aria-label={t('common.back')}
              title={t('common.back')}
              className="w-9 h-9 rounded-full bg-[var(--bg-subtle)] hover:bg-[var(--bg-subtle-hover)] border border-[var(--border-subtle)] flex items-center justify-center text-[var(--text-primary)] active:scale-90 transition-all flex-shrink-0"
            >
              <ArrowLeft aria-hidden="true" className="w-4 h-4 stroke-[2.2]" />
            </button>

            <div className="flex-1 min-w-0">
              <h1 className="text-[var(--text-primary)] font-extrabold text-[15px] tracking-tight leading-tight truncate">
                {t('members.title')}
              </h1>
              <p className="font-num text-[11px] text-[var(--text-muted)] mt-0.5 truncate">
                {t('members.count', { count: listWarga.length })} · {aktifCount} {t('members.filterActive')}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setModalTambah(true)}
              className="h-9 rounded-full bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white pl-3 pr-3.5 text-xs font-bold flex items-center gap-1.5 active:scale-95 transition-all shadow-xs flex-shrink-0"
            >
              <UserPlus aria-hidden="true" className="w-3.5 h-3.5 stroke-[2.2]" />
              <span>{isEn ? 'Add' : 'Tambah'}</span>
            </button>
          </div>

          {/* Search Input */}
          <div className="flex items-center gap-2 bg-[var(--bg-subtle)] border border-[var(--border-subtle)] rounded-full px-3.5 h-10 focus-within:border-[var(--brand)] focus-within:ring-2 focus-within:ring-[var(--focus-ring)]/40 transition-all">
            <Search aria-hidden="true" className="w-4 h-4 text-[var(--text-muted)] stroke-[2] flex-shrink-0" />
            <label htmlFor="members-search-input" className="sr-only">
              {t('members.searchPlaceholder')}
            </label>
            <input
              id="members-search-input"
              type="text"
              placeholder={t('members.searchPlaceholder')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="flex-1 min-w-0 h-full bg-transparent text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none"
            />
            {search && (
              <button
                type="button"
                onClick={() => setSearch('')}
                aria-label={isEn ? 'Clear search' : 'Hapus pencarian'}
                className="w-6 h-6 rounded-full bg-[var(--bg-surface)] text-[var(--text-muted)] hover:text-[var(--text-primary)] flex items-center justify-center flex-shrink-0"
              >
                <X aria-hidden="true" className="w-3 h-3 stroke-[2.2]" />
              </button>
            )}
          </div>

          {/* Filter Pills */}
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar -mx-1 px-1">
            {filters.map((f) => {
              const active = filter === f.key
              return (
                <button
                  key={f.key}
                  type="button"
                  onClick={() => setFilter(f.key)}
                  aria-pressed={active}
                  className={`flex-shrink-0 h-8 px-3 rounded-full text-[11px] font-semibold transition-colors flex items-center gap-1.5 ${
                    active
                      ? 'bg-[var(--brand)] text-white'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-secondary)] border border-[var(--border-subtle)] hover:bg-[var(--bg-subtle-hover)]'
                  }`}
                >
                  <span>{f.label}</span>
                  <span
                    className={`font-num text-[10px] font-bold px-1.5 py-0.5 rounded-full leading-none ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-[var(--bg-surface)] text-[var(--text-muted)]'
                    }`}
                  >
                    {f.count}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        {/* ── CONTENT ── */}
        <div className="flex-1 px-4 pt-3.5 pb-4 flex flex-col gap-3">
          {/* Ringkasan Cepat */}
          <div className="grid grid-cols-3 gap-2">
            <Card className="px-2.5 py-2.5 text-center">
              <p className="text-[10px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                {isEn ? 'Total' : 'Total'}
              </p>
              <p className="font-num text-base font-extrabold text-[var(--text-primary)] mt-0.5">
                {listWarga.length}
              </p>
            </Card>
            <Card className="px-2.5 py-2.5 text-center">
              <p className="text-[10px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                {isEn ? 'Paid' : 'Lunas'}
              </p>
              <p className="font-num text-base font-extrabold text-[var(--brand-ink)] mt-0.5">
                {lunasCount}
              </p>
            </Card>
            <Card className="px-2.5 py-2.5 text-center">
              <p className="text-[10px] font-semibold text-[var(--text-muted)] uppercase tracking-wider">
                {isEn ? 'Unpaid' : 'Tunggak'}
              </p>
              <p className="font-num text-base font-extrabold text-[var(--danger-ink)] mt-0.5">
                {belumLunasCount}
              </p>
            </Card>
          </div>

          {/* Feedback Toast */}
          {toastMsg && (
            <div
              role="status"
              className="bg-[var(--brand-soft)] border border-[var(--brand)]/25 text-[var(--brand-ink)] text-xs font-bold px-3.5 py-2.5 rounded-xl flex items-center gap-2 animate-fade-in"
            >
              <CheckCircle2 aria-hidden="true" className="w-4 h-4 stroke-[2.2] flex-shrink-0" />
              <span>{toastMsg}</span>
            </div>
          )}

          {/* Member List */}
          <div className="flex flex-col gap-2.5">
            {filtered.map((a, idx) => {
              const isMenuOpen = menuOpen === a.id
              const openUpward = idx >= filtered.length - 2 && filtered.length > 2
              return (
                <Card
                  key={a.id}
                  className={`flex items-center gap-3 p-3.5 relative transition-opacity ${
                    !a.aktif ? 'opacity-70' : ''
                  } ${isMenuOpen ? 'z-20' : 'z-0'}`}
                >
                  {/* Initials Avatar */}
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-xs font-extrabold flex-shrink-0 ${
                      !a.aktif
                        ? 'bg-[var(--bg-subtle)] text-[var(--text-muted)] border border-[var(--border-subtle)]'
                        : (avatarStyle[a.peran] || avatarStyle.Anggota)
                    }`}
                  >
                    {getInitials(a.nama)}
                  </div>

                  {/* Member Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <p className="text-[13px] font-bold text-[var(--text-primary)] truncate max-w-[145px]">
                        {a.nama}
                      </p>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex-shrink-0 leading-none ${
                          peranBadgeStyle[a.peran] || peranBadgeStyle.Anggota
                        }`}
                      >
                        {trRole(a.peran)}
                      </span>
                      {!a.aktif && (
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-[var(--danger-soft)] text-[var(--danger-ink)] border border-[var(--danger-border)] flex-shrink-0 leading-none">
                          {t('members.filterInactive')}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center flex-wrap gap-x-2.5 gap-y-1 mt-1 text-[11px]">
                      <span className="font-num text-[var(--text-muted)] inline-flex items-center gap-1">
                        <Phone aria-hidden="true" className="w-3 h-3 opacity-70 stroke-[2]" />
                        {a.noHp}
                      </span>
                      <span
                        className={`font-semibold inline-flex items-center gap-1 ${
                          a.statusIuran === 'lunas' ? 'text-[var(--brand-ink)]' : 'text-[var(--danger-ink)]'
                        }`}
                      >
                        {a.statusIuran === 'lunas' ? (
                          <>
                            <Check aria-hidden="true" className="w-3 h-3 stroke-[2.5]" />
                            <span>{t('members.duesPaid')}</span>
                          </>
                        ) : (
                          <>
                            <AlertCircle aria-hidden="true" className="w-3 h-3 stroke-[2.2]" />
                            <span>{t('members.duesUnpaid')}</span>
                          </>
                        )}
                      </span>
                    </div>
                  </div>

                  {/* Row Actions Menu */}
                  <div className="relative flex-shrink-0" ref={isMenuOpen ? menuContainerRef : null}>
                    <button
                      type="button"
                      aria-label={`Menu ${a.nama}`}
                      aria-expanded={isMenuOpen}
                      onClick={() => setMenuOpen(isMenuOpen ? null : a.id)}
                      className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[var(--bg-subtle)] text-[var(--text-secondary)] active:scale-90 transition-all"
                    >
                      <MoreVertical aria-hidden="true" className="w-4 h-4 stroke-[2]" />
                    </button>

                    {isMenuOpen && (
                      <div
                        className={`absolute right-0 ${
                          openUpward ? 'bottom-10' : 'top-10'
                        } bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl shadow-[var(--shadow-float)] z-30 w-48 overflow-hidden py-1 animate-scale-up`}
                      >
                        {canRecordCash && (
                          <button
                            type="button"
                            onClick={() => {
                              setMenuOpen(null)
                              navigate('/pengurus/bantuan-tunai')
                            }}
                            className="w-full min-h-[42px] text-left px-3.5 py-2 text-xs text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] font-semibold flex items-center gap-2.5 transition-colors"
                          >
                            <Banknote aria-hidden="true" className="w-4 h-4 text-[var(--brand-ink)] stroke-[2]" />
                            <span>{t('members.recordCash')}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(a)}
                          className="w-full min-h-[42px] text-left px-3.5 py-2 text-xs text-[var(--text-primary)] hover:bg-[var(--bg-surface-hover)] font-semibold flex items-center gap-2.5 transition-colors"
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
              )
            })}

            {filtered.length === 0 && (
              <Card className="flex flex-col items-center py-10 px-6 gap-2.5 text-center">
                <div className="w-12 h-12 rounded-full bg-[var(--bg-subtle)] text-[var(--text-muted)] flex items-center justify-center">
                  <Search aria-hidden="true" className="w-5 h-5 stroke-[1.8]" />
                </div>
                <p className="text-xs font-semibold text-[var(--text-secondary)]">{t('members.notFound')}</p>
                {(search || filter !== 'Semua') && (
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => {
                      setSearch('')
                      setFilter('Semua')
                    }}
                  >
                    {isEn ? 'Reset Filter' : 'Reset Filter'}
                  </Button>
                )}
              </Card>
            )}
          </div>
        </div>

        {/* ── MODAL TAMBAH ANGGOTA ── */}
        <Modal
          isOpen={modalTambah}
          onClose={closeModalTambah}
          labelledBy="modal-tambah-anggota-title"
        >
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-[var(--brand-soft)] text-[var(--brand-ink)] flex items-center justify-center flex-shrink-0">
                <UserPlus aria-hidden="true" className="w-4 h-4 stroke-[2.2]" />
              </div>
              <h3 id="modal-tambah-anggota-title" className="font-bold text-base text-[var(--text-primary)]">
                {t('members.modalTitle')}
              </h3>
            </div>
            <button
              type="button"
              onClick={closeModalTambah}
              aria-label={t('common.close')}
              className="w-9 h-9 rounded-full bg-[var(--bg-subtle)] hover:bg-[var(--bg-subtle-hover)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors flex-shrink-0"
            >
              <X aria-hidden="true" className="w-4 h-4 stroke-[2]" />
            </button>
          </div>

          <form onSubmit={handleSimpanAnggota} className="space-y-3.5">
            <div>
              <label htmlFor="member-add-name" className="text-xs text-[var(--text-secondary)] font-semibold block mb-1.5">
                {t('members.nameLabel')}
              </label>
              <input
                id="member-add-name"
                type="text"
                placeholder={t('members.namePlaceholder')}
                value={namaBaru}
                onChange={(e) => setNamaBaru(e.target.value)}
                className="w-full min-h-[44px] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2.5 text-xs bg-[var(--bg-subtle)] text-[var(--text-primary)] focus:border-[var(--brand)]"
                required
              />
            </div>

            <div>
              <label htmlFor="member-add-phone" className="text-xs text-[var(--text-secondary)] font-semibold block mb-1.5">
                {t('members.phoneLabel')}
              </label>
              <input
                id="member-add-phone"
                type="tel"
                placeholder="0812-xxxx-xxxx"
                value={noHpBaru}
                onChange={(e) => setNoHpBaru(e.target.value)}
                className="font-num w-full min-h-[44px] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2.5 text-xs bg-[var(--bg-subtle)] text-[var(--text-primary)] focus:border-[var(--brand)]"
              />
            </div>

            <div>
              <label htmlFor="member-add-role" className="text-xs text-[var(--text-secondary)] font-semibold block mb-1.5">
                {t('members.roleLabel')}
              </label>
              <select
                id="member-add-role"
                value={isKetua ? peranBaru : 'Anggota'}
                onChange={(e) => setPeranBaru(e.target.value)}
                disabled={!isKetua}
                className="w-full min-h-[44px] border border-[var(--border-subtle)] rounded-xl px-3.5 py-2.5 text-xs bg-[var(--bg-subtle)] text-[var(--text-primary)] focus:border-[var(--brand)] disabled:opacity-75"
              >
                <option value="Anggota">{t('members.roleMember')}</option>
                {isKetua && (
                  <>
                    <option value="Sekretaris">{t('members.roleSecretary')}</option>
                    <option value="Bendahara">{t('members.roleTreasurer')}</option>
                    <option value="Ketua">{t('members.roleChair')}</option>
                  </>
                )}
              </select>
              {!isKetua && (
                <p className="text-[11px] text-[var(--text-muted)] mt-1">
                  {isEn
                    ? 'Only the RT 05 Chairperson can assign officer roles.'
                    : 'Hanya Ketua RT 05 yang berwenang menetapkan peran pengurus.'}
                </p>
              )}
            </div>

            <div className="flex gap-2 pt-2">
              <Button type="button" variant="outline" full onClick={closeModalTambah}>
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
