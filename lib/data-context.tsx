'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import {
  alunos as seedAlunos,
  avaliacoes as seedAvaliacoes,
  peis as seedPEIs,
  type Aluno,
  type Avaliacao,
  type PEI,
} from './mock-data'
import { calculateAge, createPEISnapshot, enrichAlunosWithInsights, normalizeAvaliacao, normalizePEI } from './data-utils'

interface DataContextType {
  alunos: Aluno[]
  avaliacoes: Avaliacao[]
  peis: PEI[]
  isHydrated: boolean
  addAluno: (aluno: Omit<Aluno, 'id'>) => Aluno
  updateAluno: (id: string, data: Partial<Aluno>) => void
  addAvaliacao: (avaliacao: Omit<Avaliacao, 'id'>) => Avaliacao
  updatePEI: (id: string, data: Partial<PEI>) => void
  addPEI: (pei: Omit<PEI, 'id' | 'historicoVersoes'> & { historicoVersoes?: PEI['historicoVersoes'] }) => PEI
  savePEIRevision: (alunoId: string, data: Omit<PEI, 'id' | 'alunoId' | 'versao' | 'dataGeracao' | 'historicoVersoes'>) => PEI
  approvePEI: (alunoId: string) => void
  restorePEIVersion: (alunoId: string, versionNumber: number) => void
  resetDemoData: () => void
}

const STORAGE_KEY = 'makerhub.demo.data.v3'

function createInitialState() {
  const avaliacoes = seedAvaliacoes.map(normalizeAvaliacao)
  const alunos = enrichAlunosWithInsights([...seedAlunos], avaliacoes)
  const peis = seedPEIs.map(normalizePEI)
  return { alunos, avaliacoes, peis }
}

const DataContext = createContext<DataContextType | undefined>(undefined)

export function DataProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState(createInitialState)
  const [isHydrated, setIsHydrated] = useState(false)

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (!saved) {
      setIsHydrated(true)
      return
    }

    try {
      const parsed = JSON.parse(saved) as typeof state
      const normalizedAvaliacoes = (parsed.avaliacoes ?? seedAvaliacoes).map(normalizeAvaliacao)
      setState({
        alunos: enrichAlunosWithInsights(parsed.alunos ?? seedAlunos, normalizedAvaliacoes),
        avaliacoes: normalizedAvaliacoes,
        peis: (parsed.peis ?? seedPEIs).map(normalizePEI),
      })
    } catch {
      window.localStorage.removeItem(STORAGE_KEY)
      setState(createInitialState())
    } finally {
      setIsHydrated(true)
    }
  }, [])

  useEffect(() => {
    if (!isHydrated) return
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
  }, [state, isHydrated])

  const addAluno = useCallback((alunoData: Omit<Aluno, 'id'>) => {
    const newAluno: Aluno = {
      ...alunoData,
      id: String(Date.now()),
      idade: alunoData.idade || calculateAge(alunoData.dataNascimento),
    }

    setState((prev: typeof state) => ({
      ...prev,
      alunos: enrichAlunosWithInsights([...prev.alunos, newAluno], prev.avaliacoes),
    }))

    return newAluno
  }, [])

  const updateAluno = useCallback((id: string, data: Partial<Aluno>) => {
    setState((prev: typeof state) => {
      const nextAlunos = prev.alunos.map((aluno: Aluno) =>
        aluno.id === id
          ? {
              ...aluno,
              ...data,
              idade: data.dataNascimento ? calculateAge(data.dataNascimento) : data.idade ?? aluno.idade,
            }
          : aluno
      )

      return {
        ...prev,
        alunos: enrichAlunosWithInsights(nextAlunos, prev.avaliacoes),
      }
    })
  }, [])

  const addAvaliacao = useCallback((avaliacaoData: Omit<Avaliacao, 'id'>) => {
    const newAvaliacao: Avaliacao = normalizeAvaliacao({
      ...avaliacaoData,
      id: String(Date.now()),
    })

    setState((prev: typeof state) => {
      const nextAvaliacoes = [...prev.avaliacoes, newAvaliacao]
      return {
        ...prev,
        avaliacoes: nextAvaliacoes,
        alunos: enrichAlunosWithInsights(prev.alunos, nextAvaliacoes),
      }
    })

    return newAvaliacao
  }, [])

  const updatePEI = useCallback((id: string, data: Partial<PEI>) => {
    setState((prev: typeof state) => ({
      ...prev,
      peis: prev.peis.map((pei: PEI) =>
        pei.id === id
          ? normalizePEI({
              ...pei,
              ...data,
            })
          : pei
      ),
    }))
  }, [])

  const addPEI = useCallback((peiData: Omit<PEI, 'id' | 'historicoVersoes'> & { historicoVersoes?: PEI['historicoVersoes'] }) => {
    const newPEI: PEI = normalizePEI({
      ...peiData,
      id: String(Date.now()),
      historicoVersoes: peiData.historicoVersoes ?? [],
    })

    setState((prev: typeof state) => ({
      ...prev,
      peis: [...prev.peis.filter((pei: PEI) => pei.alunoId !== peiData.alunoId), newPEI],
    }))

    return newPEI
  }, [])

  const savePEIRevision = useCallback((alunoId: string, data: Omit<PEI, 'id' | 'alunoId' | 'versao' | 'dataGeracao' | 'historicoVersoes'>) => {
    const today = new Date().toISOString().split('T')[0]
    let savedPEI: PEI | undefined

    setState((prev: typeof state) => {
      const current = prev.peis.find((pei: PEI) => pei.alunoId === alunoId)
      const history = current ? [...(current.historicoVersoes ?? []), createPEISnapshot(current)] : []
      const nextVersion = (current?.versao ?? 0) + 1

      const nextPEI = normalizePEI({
        id: current?.id ?? String(Date.now()),
        alunoId,
        versao: nextVersion,
        status: 'em_revisao',
        dataGeracao: today,
        dataAprovacao: undefined,
        areasPrioritarias: data.areasPrioritarias,
        objetivosGerais: data.objetivosGerais,
        metasCurtoPrazo: data.metasCurtoPrazo,
        estrategias: data.estrategias,
        indicadores: data.indicadores,
        recomendacoesFamilia: data.recomendacoesFamilia,
        observacoesGerais: data.observacoesGerais,
        historicoVersoes: history,
      })

      savedPEI = nextPEI

      return {
        ...prev,
        peis: [...prev.peis.filter((pei: PEI) => pei.alunoId !== alunoId), nextPEI],
      }
    })

    return savedPEI as PEI
  }, [])

  const approvePEI = useCallback((alunoId: string) => {
    const today = new Date().toISOString().split('T')[0]
    setState((prev: typeof state) => ({
      ...prev,
      peis: prev.peis.map((pei: PEI) =>
        pei.alunoId === alunoId
          ? normalizePEI({
              ...pei,
              status: 'aprovado',
              dataAprovacao: today,
            })
          : pei
      ),
    }))
  }, [])

  const restorePEIVersion = useCallback((alunoId: string, versionNumber: number) => {
    const today = new Date().toISOString().split('T')[0]
    setState((prev: typeof state) => {
      const current = prev.peis.find((pei: PEI) => pei.alunoId === alunoId)
      if (!current) return prev

      const snapshot = current.historicoVersoes?.find((item: NonNullable<PEI['historicoVersoes']>[number]) => item.versao === versionNumber)
      if (!snapshot) return prev

      const nextHistory = [...(current.historicoVersoes ?? []), createPEISnapshot(current)]

      const restored = normalizePEI({
        ...current,
        versao: current.versao + 1,
        status: 'em_revisao',
        dataGeracao: today,
        dataAprovacao: undefined,
        areasPrioritarias: snapshot.conteudo.areasPrioritarias,
        objetivosGerais: snapshot.conteudo.objetivosGerais,
        metasCurtoPrazo: snapshot.conteudo.metasCurtoPrazo,
        estrategias: snapshot.conteudo.estrategias,
        indicadores: snapshot.conteudo.indicadores,
        recomendacoesFamilia: snapshot.conteudo.recomendacoesFamilia,
        observacoesGerais: snapshot.conteudo.observacoesGerais,
        historicoVersoes: nextHistory,
      })

      return {
        ...prev,
        peis: prev.peis.map((pei: PEI) => (pei.alunoId === alunoId ? restored : pei)),
      }
    })
  }, [])

  const resetDemoData = useCallback(() => {
    const initial = createInitialState()
    setState(initial)
    window.localStorage.removeItem(STORAGE_KEY)
  }, [])

  const value = useMemo<DataContextType>(() => ({
    ...state,
    isHydrated,
    addAluno,
    updateAluno,
    addAvaliacao,
    updatePEI,
    addPEI,
    savePEIRevision,
    approvePEI,
    restorePEIVersion,
    resetDemoData,
  }), [state, isHydrated, addAluno, updateAluno, addAvaliacao, updatePEI, addPEI, savePEIRevision, approvePEI, restorePEIVersion, resetDemoData])

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>
}

export function useData() {
  const context = useContext(DataContext)
  if (!context) {
    throw new Error('useData must be used within a DataProvider')
  }
  return context
}
