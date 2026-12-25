import { rp } from './format.js'

function sanitizePdfText(str) {
  return String(str ?? '')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[^\x20-\x7E]/g, ' ')
    .replace(/\\/g, '\\\\')
    .replace(/\(/g, '\\(')
    .replace(/\)/g, '\\)')
}

function truncateText(str, maxLen) {
  const clean = String(str ?? '')
  if (clean.length <= maxLen) return clean
  return `${clean.slice(0, Math.max(0, maxLen - 3))}...`
}

function buildPdfBytes(pageStreams) {
  const objects = []
  const addObject = (body) => {
    objects.push(body)
    return objects.length
  }

  // 1: Catalog, 2: Pages, 3: Helvetica Regular, 4: Helvetica Bold
  addObject('<< /Type /Catalog /Pages 2 0 R >>')
  addObject('') // placeholder Pages
  addObject('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>')
  addObject('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>')

  const pageIds = []
  for (const stream of pageStreams) {
    const contentId = addObject(
      `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    )
    const pageId = addObject(
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents ${contentId} 0 R >>`,
    )
    pageIds.push(pageId)
  }

  objects[1] = `<< /Type /Pages /Count ${pageIds.length} /Kids [${pageIds.map(id => `${id} 0 R`).join(' ')}] >>`

  let pdf = '%PDF-1.4\n'
  const offsets = [0]

  for (let i = 0; i < objects.length; i++) {
    offsets.push(pdf.length)
    pdf += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`
  }

  const xrefOffset = pdf.length
  pdf += `xref\n0 ${objects.length + 1}\n`
  pdf += '0000000000 65535 f \n'
  for (let i = 1; i < offsets.length; i++) {
    pdf += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`
  }

  pdf += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`
  return new TextEncoder().encode(pdf)
}

function drawText(cmds, { x, y, text, font = 'F1', size = 10, color = [0.09, 0.14, 0.11] }) {
  cmds.push(`${color[0]} ${color[1]} ${color[2]} rg`)
  cmds.push(`BT /${font} ${size} Tf 1 0 0 1 ${x} ${y} Tm (${sanitizePdfText(text)}) Tj ET`)
}

function drawRect(cmds, { x, y, w, h, fill, stroke, lineWidth = 0.8 }) {
  cmds.push('q')
  if (fill) cmds.push(`${fill[0]} ${fill[1]} ${fill[2]} rg`)
  if (stroke) {
    cmds.push(`${lineWidth} w`)
    cmds.push(`${stroke[0]} ${stroke[1]} ${stroke[2]} RG`)
  }
  const op = fill && stroke ? 'B' : fill ? 'f' : 'S'
  cmds.push(`${x} ${y} ${w} ${h} re ${op}`)
  cmds.push('Q')
}

function drawLine(cmds, { x1, y1, x2, y2, color = [0.86, 0.85, 0.82], lineWidth = 0.7 }) {
  cmds.push('q')
  cmds.push(`${lineWidth} w`)
  cmds.push(`${color[0]} ${color[1]} ${color[2]} RG`)
  cmds.push(`${x1} ${y1} m ${x2} ${y2} l S`)
  cmds.push('Q')
}

export function buatPdfLaporanKas({
  bulan,
  totalMasuk,
  totalKeluar,
  saldoKas,
  transaksi = [],
  ketua = 'H. Bambang Sujatmiko',
  bendahara = 'Siti Rahayu, S.E.',
  dicetakOleh = 'Anggota RT 05',
}) {
  const surplus = totalMasuk - totalKeluar
  const tanggalCetak = new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })

  const pages = []
  let cmds = []

  const addHeader = (pageNo) => {
    // Banner hijau tua resmi Tarunesha
    drawRect(cmds, { x: 40, y: 742, w: 515, h: 66, fill: [0.071, 0.306, 0.216] })
    drawText(cmds, {
      x: 56,
      y: 786,
      text: 'PATUNGAN BANK KOMUNITAS TARUNESHA RT 05 / RW 02',
      font: 'F2',
      size: 12,
      color: [1, 1, 1],
    })
    drawText(cmds, {
      x: 56,
      y: 769,
      text: `Laporan Kas Bulanan Transparan - Periode ${bulan}`,
      font: 'F1',
      size: 10,
      color: [0.84, 0.92, 0.88],
    })
    drawText(cmds, {
      x: 56,
      y: 753,
      text: `Dicetak: ${tanggalCetak} | Oleh: ${dicetakOleh} | Hal. ${pageNo}`,
      font: 'F1',
      size: 8.5,
      color: [0.76, 0.87, 0.82],
    })
  }

  const addTableHeader = (yTop) => {
    drawRect(cmds, {
      x: 40,
      y: yTop - 22,
      w: 515,
      h: 22,
      fill: [0.93, 0.96, 0.94],
      stroke: [0.82, 0.86, 0.84],
      lineWidth: 0.6,
    })
    drawText(cmds, { x: 48, y: yTop - 15, text: 'Tanggal', font: 'F2', size: 8.5 })
    drawText(cmds, { x: 118, y: yTop - 15, text: 'Keterangan Transaksi', font: 'F2', size: 8.5 })
    drawText(cmds, { x: 315, y: yTop - 15, text: 'Kategori', font: 'F2', size: 8.5 })
    drawText(cmds, { x: 392, y: yTop - 15, text: 'Pihak', font: 'F2', size: 8.5 })
    drawText(cmds, { x: 472, y: yTop - 15, text: 'Nominal', font: 'F2', size: 8.5 })
    return yTop - 22
  }

  let pageNo = 1
  addHeader(pageNo)

  // Kartu Ringkasan 3 Kolom
  const cards = [
    { label: 'TOTAL KAS MASUK', val: `+${rp(totalMasuk)}`, color: [0.071, 0.306, 0.216] },
    { label: 'TOTAL KAS KELUAR', val: `-${rp(totalKeluar)}`, color: [0.706, 0.137, 0.094] },
    { label: 'SALDO KAS RT 05', val: rp(saldoKas), color: [0.09, 0.14, 0.11] },
  ]
  const cardW = 165
  cards.forEach((c, idx) => {
    const cx = 40 + idx * (cardW + 10)
    drawRect(cmds, {
      x: cx,
      y: 676,
      w: cardW,
      h: 54,
      fill: [0.985, 0.984, 0.976],
      stroke: [0.85, 0.84, 0.80],
    })
    drawText(cmds, { x: cx + 12, y: 713, text: c.label, font: 'F2', size: 7.5, color: [0.42, 0.48, 0.45] })
    drawText(cmds, { x: cx + 12, y: 691, text: c.val, font: 'F2', size: 12, color: c.color })
  })

  // Baris surplus/defisit
  drawRect(cmds, {
    x: 40,
    y: 644,
    w: 515,
    h: 24,
    fill: [0.91, 0.96, 0.93],
    stroke: [0.78, 0.88, 0.83],
  })
  drawText(cmds, {
    x: 52,
    y: 653,
    text: `Arus Kas Bersih ${bulan}: ${surplus >= 0 ? '+' : '-'}${rp(Math.abs(surplus))} (${transaksi.length} transaksi tercatat)`,
    font: 'F2',
    size: 9,
    color: surplus >= 0 ? [0.071, 0.306, 0.216] : [0.706, 0.137, 0.094],
  })

  drawText(cmds, {
    x: 40,
    y: 622,
    text: `BUKU JURNAL KAS - ${bulan.toUpperCase()}`,
    font: 'F2',
    size: 10,
  })

  let y = addTableHeader(612)

  if (transaksi.length === 0) {
    drawRect(cmds, { x: 40, y: y - 34, w: 515, h: 34, stroke: [0.86, 0.85, 0.82] })
    drawText(cmds, {
      x: 52,
      y: y - 21,
      text: `Belum ada transaksi kas tercatat pada periode ${bulan}.`,
      font: 'F1',
      size: 9,
      color: [0.42, 0.48, 0.45],
    })
    y -= 34
  } else {
    for (let i = 0; i < transaksi.length; i++) {
      const tx = transaksi[i]
      if (y < 140) {
        pages.push(cmds.join('\n'))
        cmds = []
        pageNo += 1
        addHeader(pageNo)
        y = addTableHeader(724)
      }

      const rowH = 24
      if (i % 2 === 1) {
        drawRect(cmds, { x: 40, y: y - rowH, w: 515, h: rowH, fill: [0.985, 0.985, 0.98] })
      }
      drawLine(cmds, { x1: 40, y1: y - rowH, x2: 555, y2: y - rowH, color: [0.9, 0.89, 0.87] })

      const isMasuk = tx.jenis === 'masuk'
      const nominalLabel = `${isMasuk ? '+' : '-'}${rp(tx.nominal)}`

      drawText(cmds, { x: 48, y: y - 16, text: truncateText(tx.tgl, 12), size: 8.2, color: [0.35, 0.4, 0.37] })
      drawText(cmds, { x: 118, y: y - 16, text: truncateText(tx.judul, 36), font: 'F2', size: 8.3 })
      drawText(cmds, { x: 315, y: y - 16, text: truncateText(tx.kategori, 14), size: 8.2, color: [0.35, 0.4, 0.37] })
      drawText(cmds, { x: 392, y: y - 16, text: truncateText(tx.oleh, 15), size: 8.2, color: [0.35, 0.4, 0.37] })
      drawText(cmds, {
        x: 472,
        y: y - 16,
        text: nominalLabel,
        font: 'F2',
        size: 8.3,
        color: isMasuk ? [0.071, 0.306, 0.216] : [0.706, 0.137, 0.094],
      })

      y -= rowH
    }
  }

  // Blok Tanda Tangan
  if (y < 145) {
    pages.push(cmds.join('\n'))
    cmds = []
    pageNo += 1
    addHeader(pageNo)
    y = 700
  }

  const sigY = Math.min(y - 34, 155)
  drawLine(cmds, { x1: 40, y1: sigY + 26, x2: 555, y2: sigY + 26, color: [0.85, 0.84, 0.80] })

  drawText(cmds, { x: 64, y: sigY + 6, text: 'Mengetahui,', size: 9, color: [0.35, 0.4, 0.37] })
  drawText(cmds, { x: 64, y: sigY - 8, text: 'Ketua RT 05 Tarunesha', font: 'F2', size: 9 })
  drawText(cmds, { x: 64, y: sigY - 52, text: ketua, font: 'F2', size: 9.5 })

  drawText(cmds, { x: 365, y: sigY + 6, text: `Desa Tarunesha, ${tanggalCetak}`, size: 9, color: [0.35, 0.4, 0.37] })
  drawText(cmds, { x: 365, y: sigY - 8, text: 'Bendahara Kas RT 05', font: 'F2', size: 9 })
  drawText(cmds, { x: 365, y: sigY - 52, text: bendahara, font: 'F2', size: 9.5 })

  drawText(cmds, {
    x: 40,
    y: 36,
    text: 'Dokumen ini dihasilkan otomatis dari sistem Patungan Bank Tarunesha RT 05 untuk transparansi warga.',
    size: 7.5,
    color: [0.48, 0.52, 0.50],
  })

  pages.push(cmds.join('\n'))
  return buildPdfBytes(pages)
}

export function unduhPdfLaporanKas(params) {
  const bytes = buatPdfLaporanKas(params)
  const slug = String(params.bulan || 'Laporan').replace(/\s+/g, '_')
  const filename = `Laporan_Kas_Tarunesha_${slug}.pdf`

  const blob = new Blob([bytes], { type: 'application/pdf' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  setTimeout(() => URL.revokeObjectURL(url), 1000)

  return filename
}
