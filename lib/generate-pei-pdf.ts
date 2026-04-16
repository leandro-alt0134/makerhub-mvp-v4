import type { Aluno, PEI, Avaliacao, Profissional } from './mock-data'

interface GeneratePEIPDFParams {
  aluno: Aluno
  pei: PEI
  avaliacoes: Avaliacao[]
  profissionais: Profissional[]
}

export async function generatePEIPDF({ aluno, pei, avaliacoes, profissionais }: GeneratePEIPDFParams) {
  // Importação dinâmica para evitar erros de SSR
  if (typeof window === 'undefined') {
    throw new Error('A geração de PDF só pode ocorrer no navegador.')
  }

  const jspdfModule = await import('jspdf/dist/jspdf.umd.min.js')
  const jsPDF = jspdfModule.jsPDF || jspdfModule.default?.jsPDF || jspdfModule.default

  if (!jsPDF) {
    throw new Error('Não foi possível carregar a biblioteca de PDF no navegador.')
  }

  const doc = new jsPDF()
  const pageWidth = doc.internal.pageSize.getWidth()
  const pageHeight = doc.internal.pageSize.getHeight()
  const margin = 20
  const contentWidth = pageWidth - 2 * margin
  let y = margin

  // Cores da identidade visual Universo Maker
  const colors = {
    primary: [13, 59, 102] as [number, number, number], // #0D3B66
    secondary: [31, 122, 140] as [number, number, number], // #1F7A8C
    accent: [247, 183, 49] as [number, number, number], // #F7B731
    green: [46, 139, 87] as [number, number, number], // #2E8B57
    orange: [229, 122, 46] as [number, number, number], // #E57A2E
    text: [51, 51, 51] as [number, number, number],
    lightGray: [245, 245, 245] as [number, number, number],
  }

  // Função auxiliar para adicionar nova página se necessário
  const checkPageBreak = (requiredSpace: number) => {
    if (y + requiredSpace > pageHeight - margin) {
      doc.addPage()
      y = margin
      return true
    }
    return false
  }

  // Função para desenhar linha separadora
  const drawSeparator = () => {
    doc.setDrawColor(...colors.lightGray)
    doc.setLineWidth(0.5)
    doc.line(margin, y, pageWidth - margin, y)
    y += 8
  }

  // ==================== CABEÇALHO ====================
  // Fundo do cabeçalho
  doc.setFillColor(...colors.primary)
  doc.rect(0, 0, pageWidth, 45, 'F')

  // Título
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(22)
  doc.setFont('helvetica', 'bold')
  doc.text('UNIVERSO MAKER', margin, 18)

  doc.setFontSize(14)
  doc.setFont('helvetica', 'normal')
  doc.text('Plano Educacional Individualizado (PEI)', margin, 28)

  // Data e versão
  doc.setFontSize(10)
  doc.text(`Versão ${pei.versao} | Gerado em ${new Date(pei.dataGeracao).toLocaleDateString('pt-BR')}`, margin, 38)

  // Status badge
  const statusLabels: Record<string, string> = {
    rascunho: 'RASCUNHO',
    em_revisao: 'EM REVISÃO',
    aprovado: 'APROVADO',
  }
  const statusColors: Record<string, [number, number, number]> = {
    rascunho: colors.orange,
    em_revisao: colors.secondary,
    aprovado: colors.green,
  }

  const statusText = statusLabels[pei.status]
  const statusWidth = doc.getTextWidth(statusText) + 12
  doc.setFillColor(...statusColors[pei.status])
  doc.roundedRect(pageWidth - margin - statusWidth, 14, statusWidth, 10, 2, 2, 'F')
  doc.setTextColor(255, 255, 255)
  doc.setFontSize(9)
  doc.setFont('helvetica', 'bold')
  doc.text(statusText, pageWidth - margin - statusWidth + 6, 21)

  y = 60

  // ==================== DADOS DO ALUNO ====================
  doc.setFillColor(...colors.lightGray)
  doc.roundedRect(margin, y, contentWidth, 40, 3, 3, 'F')

  doc.setTextColor(...colors.primary)
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.text('DADOS DO ALUNO', margin + 8, y + 12)

  doc.setTextColor(...colors.text)
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')

  const col1 = margin + 8
  const col2 = margin + contentWidth / 3

  doc.setFont('helvetica', 'bold')
  doc.text('Nome:', col1, y + 22)
  doc.setFont('helvetica', 'normal')
  doc.text(aluno.nome, col1 + 15, y + 22)

  doc.setFont('helvetica', 'bold')
  doc.text('Idade:', col2, y + 22)
  doc.setFont('helvetica', 'normal')
  doc.text(`${aluno.idade} anos`, col2 + 15, y + 22)

  doc.setFont('helvetica', 'bold')
  doc.text('Nível de Suporte:', col1, y + 32)
  doc.setFont('helvetica', 'normal')
  doc.text(aluno.nivelSuporte, col1 + 30, y + 32)

  doc.setFont('helvetica', 'bold')
  doc.text('Diagnóstico:', col2, y + 32)
  doc.setFont('helvetica', 'normal')
  doc.text(aluno.diagnostico, col2 + 25, y + 32)

  
  y += 52

  // ==================== ÁREAS PRIORITÁRIAS ====================
  doc.setTextColor(...colors.primary)
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.text('ÁREAS PRIORITÁRIAS', margin, y)
  y += 8

  // Badges das áreas
  let badgeX = margin
  pei.areasPrioritarias.forEach((area) => {
    const textWidth = doc.getTextWidth(area) + 10
    if (badgeX + textWidth > pageWidth - margin) {
      badgeX = margin
      y += 10
    }
    doc.setFillColor(...colors.secondary)
    doc.roundedRect(badgeX, y - 5, textWidth, 8, 2, 2, 'F')
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    doc.text(area, badgeX + 5, y + 1)
    badgeX += textWidth + 6
  })

  y += 18
  drawSeparator()

  // ==================== OBJETIVOS GERAIS ====================
  doc.setTextColor(...colors.primary)
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.text('OBJETIVOS GERAIS', margin, y)
  y += 10

  doc.setTextColor(...colors.text)
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')

  pei.objetivosGerais.forEach((objetivo) => {
    checkPageBreak(12)
    doc.setFillColor(...colors.accent)
    doc.circle(margin + 3, y - 1.5, 2, 'F')
    const lines = doc.splitTextToSize(objetivo, contentWidth - 15)
    doc.text(lines, margin + 10, y)
    y += lines.length * 6 + 4
  })

  y += 6
  drawSeparator()

  // ==================== METAS DE CURTO PRAZO ====================
  checkPageBreak(40)
  doc.setTextColor(...colors.primary)
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.text('METAS DE CURTO PRAZO', margin, y)
  y += 10

  pei.metasCurtoPrazo.forEach((meta) => {
    checkPageBreak(25)
    
    // Card da meta
    doc.setFillColor(...colors.lightGray)
    const cardHeight = 18
    doc.roundedRect(margin, y, contentWidth, cardHeight, 2, 2, 'F')

    // Status indicator
    const statusMetaColors: Record<string, [number, number, number]> = {
      pendente: [150, 150, 150],
      em_andamento: colors.secondary,
      concluida: colors.green,
    }
    doc.setFillColor(...statusMetaColors[meta.status])
    doc.circle(margin + 8, y + cardHeight / 2, 3, 'F')

    // Texto da meta
    doc.setTextColor(...colors.text)
    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    const metaLines = doc.splitTextToSize(meta.meta, contentWidth - 80)
    doc.text(metaLines, margin + 16, y + 7)

    // Prazo
    doc.setTextColor(...colors.secondary)
    doc.setFontSize(8)
    doc.text(`Prazo: ${meta.prazo}`, pageWidth - margin - 35, y + 7)

    // Status label
    const statusMetaLabels: Record<string, string> = {
      pendente: 'Pendente',
      em_andamento: 'Em Andamento',
      concluida: 'Concluída',
    }
    doc.setTextColor(...statusMetaColors[meta.status])
    doc.text(statusMetaLabels[meta.status], pageWidth - margin - 35, y + 13)

    y += cardHeight + 4
  })

  y += 6
  drawSeparator()

  // ==================== ESTRATÉGIAS ====================
  checkPageBreak(40)
  doc.setTextColor(...colors.primary)
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.text('ESTRATÉGIAS', margin, y)
  y += 10

  doc.setTextColor(...colors.text)
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')

  pei.estrategias.forEach((estrategia, index) => {
    checkPageBreak(12)
    
    // Número em círculo
    doc.setFillColor(...colors.primary)
    doc.circle(margin + 4, y - 1.5, 4, 'F')
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(8)
    doc.setFont('helvetica', 'bold')
    doc.text(String(index + 1), margin + 2.5, y)

    // Texto
    doc.setTextColor(...colors.text)
    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    const lines = doc.splitTextToSize(estrategia, contentWidth - 20)
    doc.text(lines, margin + 14, y)
    y += lines.length * 6 + 4
  })

  y += 6
  drawSeparator()

  // ==================== INDICADORES ====================
  checkPageBreak(40)
  doc.setTextColor(...colors.primary)
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.text('INDICADORES DE ACOMPANHAMENTO', margin, y)
  y += 10

  doc.setTextColor(...colors.text)
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')

  pei.indicadores.forEach((indicador) => {
    checkPageBreak(12)
    doc.setFillColor(...colors.green)
    doc.circle(margin + 3, y - 1.5, 2, 'F')
    const lines = doc.splitTextToSize(indicador, contentWidth - 15)
    doc.text(lines, margin + 10, y)
    y += lines.length * 6 + 4
  })

  y += 6
  drawSeparator()

  // ==================== RECOMENDAÇÕES PARA A FAMÍLIA ====================
  if (pei.recomendacoesFamilia.length > 0) {
    checkPageBreak(40)
    doc.setTextColor(...colors.primary)
    doc.setFontSize(12)
    doc.setFont('helvetica', 'bold')
    doc.text('RECOMENDAÇÕES PARA A FAMÍLIA', margin, y)
    y += 10

    doc.setTextColor(...colors.text)
    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')

    pei.recomendacoesFamilia.forEach((recomendacao) => {
      checkPageBreak(14)
      doc.setFillColor(...colors.accent)
      doc.circle(margin + 3, y - 1.5, 2, 'F')
      const lines = doc.splitTextToSize(recomendacao, contentWidth - 15)
      doc.text(lines, margin + 10, y)
      y += lines.length * 6 + 4
    })

    y += 6
    drawSeparator()
  }

  // ==================== OBSERVAÇÕES GERAIS ====================
  if (pei.observacoesGerais) {
    checkPageBreak(40)
    doc.setTextColor(...colors.primary)
    doc.setFontSize(12)
    doc.setFont('helvetica', 'bold')
    doc.text('OBSERVAÇÕES GERAIS', margin, y)
    y += 10

    doc.setTextColor(...colors.text)
    doc.setFontSize(10)
    doc.setFont('helvetica', 'normal')
    const notes = doc.splitTextToSize(pei.observacoesGerais, contentWidth)
    doc.text(notes, margin, y)
    y += notes.length * 6 + 10
    drawSeparator()
  }

  // ==================== EQUIPE PROFISSIONAL ====================
  checkPageBreak(50)
  doc.setTextColor(...colors.primary)
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.text('EQUIPE PROFISSIONAL', margin, y)
  y += 10

  const profissionaisAluno = profissionais.filter(p => aluno.profissionais.includes(p.id))
  const avaliacoesConsideradas = avaliacoes.slice(0, 3)
  
  profissionaisAluno.forEach((prof) => {
    checkPageBreak(14)
    doc.setTextColor(...colors.text)
    doc.setFontSize(10)
    doc.setFont('helvetica', 'bold')
    doc.text(prof.nome, margin, y)
    doc.setFont('helvetica', 'normal')
    doc.setTextColor(...colors.secondary)
    doc.text(` - ${prof.especialidade}`, margin + doc.getTextWidth(prof.nome), y)
    y += 8
  })

  if (avaliacoesConsideradas.length > 0) {
    y += 4
    drawSeparator()
    checkPageBreak(40)
    doc.setTextColor(...colors.primary)
    doc.setFontSize(12)
    doc.setFont('helvetica', 'bold')
    doc.text('AVALIAÇÕES CONSIDERADAS', margin, y)
    y += 10

    avaliacoesConsideradas.forEach((avaliacao) => {
      checkPageBreak(18)
      doc.setTextColor(...colors.text)
      doc.setFontSize(10)
      doc.setFont('helvetica', 'bold')
      doc.text(avaliacao.nome || 'Avaliação de acompanhamento', margin, y)
      y += 5
      doc.setFont('helvetica', 'normal')
      const descricao = doc.splitTextToSize(avaliacao.descricao || avaliacao.observacoes || '', contentWidth)
      doc.text(descricao, margin, y)
      y += descricao.length * 5 + 4
    })
  }

  // ==================== RODAPÉ ====================
  const addFooter = (pageNum: number, totalPages: number) => {
    doc.setFillColor(...colors.primary)
    doc.rect(0, pageHeight - 15, pageWidth, 15, 'F')
    
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(8)
    doc.setFont('helvetica', 'normal')
    
    doc.text(
      `Universo Maker - Sistema de Gestão de Neurodivergências (SGN) | Documento gerado em ${new Date().toLocaleDateString('pt-BR')} às ${new Date().toLocaleTimeString('pt-BR')}`,
      margin,
      pageHeight - 6
    )
    
    doc.text(`Página ${pageNum} de ${totalPages}`, pageWidth - margin - 25, pageHeight - 6)
  }

  // Adicionar rodapé em todas as páginas
  const totalPages = doc.getNumberOfPages()
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i)
    addFooter(i, totalPages)
  }

  // ==================== ASSINATURA (na última página) ====================
  doc.setPage(totalPages)
  y = pageHeight - 60

  if (pei.status === 'aprovado' && pei.dataAprovacao) {
    doc.setDrawColor(...colors.primary)
    doc.setLineWidth(0.5)
    
    // Linha de assinatura
    const sigWidth = 80
    const sigX = (pageWidth - sigWidth) / 2
    doc.line(sigX, y, sigX + sigWidth, y)
    
    doc.setTextColor(...colors.text)
    doc.setFontSize(9)
    doc.setFont('helvetica', 'normal')
    doc.text('Responsável pela Aprovação', pageWidth / 2, y + 6, { align: 'center' })
    
    doc.setTextColor(...colors.green)
    doc.setFontSize(8)
    doc.text(`Aprovado em ${new Date(pei.dataAprovacao).toLocaleDateString('pt-BR')}`, pageWidth / 2, y + 12, { align: 'center' })
  }

  // Salvar o PDF
  const fileName = `PEI_${aluno.nome.replace(/\s+/g, '_')}_v${pei.versao}_${new Date().toISOString().split('T')[0]}.pdf`
  doc.save(fileName)

  return fileName
}
