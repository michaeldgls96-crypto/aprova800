import React, { useState, useEffect } from 'react';
import { 
  Flame, CheckCircle, XCircle, 
  Zap, ShieldCheck, Home, AlertTriangle, ChevronRight, 
  FileText, Eye, X
} from 'lucide-react';
import { supabase } from './supabaseClient';

// INTERFACES
interface Question {
  id: string;
  discipline: string;
  topic: string;
  statement: string;
  options: { letter: string; text: string }[];
  correctOption: string;
  explanation: string;
}

interface Material {
  id: string;
  title: string;
  discipline: string;
  topic: string;
  type: 'pdf' | 'mapa';
  url: string;
}

// LISTA MESTRA DE DISCIPLINAS (Aparecerá nas abas)
const ALL_DISCIPLINES = [
  'Todas',
  'Direito Constitucional',
  'Direito Administrativo',
  'Direito Penal',
  'Direito Processual Penal',
  'Língua Portuguesa',
  'Raciocínio Lógico',
  'Informática',
  'Legislação Especial',
  'Direitos Humanos'
];

export default function App() {
  const [currentTab, setCurrentTab] = useState<'home' | 'materials' | 'quiz' | 'errors'>('home');
  const [selectedDiscipline, setSelectedDiscipline] = useState<string>('Todas');
  const [activeMaterial, setActiveMaterial] = useState<Material | null>(null);

  // ESTADOS DE DADOS
  const [questions, setQuestions] = useState<Question[]>([]);
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // ESTADOS DO QUIZ
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [score, setScore] = useState(0);
  const [showFinished, setShowFinished] = useState(false);

  // CARREGAR DADOS DO SUPABASE
  useEffect(() => {
    async function loadData() {
      setLoading(true);
      try {
        // 1. Buscar Questões
        const { data: qData, error: qError } = await supabase.from('questions').select('*');
        if (!qError && qData) {
          const formatted = qData.map((q: any) => ({
            id: String(q.id),
            discipline: q.discipline || q.disciplina || 'Geral',
            topic: q.topic || q.topico || 'Geral',
            statement: q.statement || q.texto || q.enunciado || '',
            options: typeof q.options === 'string' ? JSON.parse(q.options) : (q.options || []),
            correctOption: q.correct_option || q.gabarito || 'A',
            explanation: q.explanation || q.comentario || 'Gabarito comentado indisponível.'
          }));
          setQuestions(formatted);
        }

        // 2. Buscar Materiais
        const { data: mData, error: mError } = await supabase.from('materials').select('*');
        if (!mError && mData) {
          const formattedM = mData.map((m: any) => ({
            id: String(m.id),
            title: m.title || m.titulo || 'Sem título',
            discipline: m.discipline || m.disciplina || 'Geral',
            topic: m.topic || m.topico || 'Geral',
            type: (m.type || m.tipo || 'pdf').toLowerCase().includes('mapa') ? 'mapa' : 'pdf',
            url: m.url || m.link || ''
          }));
          setMaterials(formattedM);
        }
      } catch (e) {
        console.error('Erro ao carregar dados:', e);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  // LÓGICA DO QUIZ
  const currentQuestion = questions[currentIndex];

  const handleConfirmAnswer = () => {
    if (!selectedOption || isAnswered || !currentQuestion) return;
    setIsAnswered(true);
    if (selectedOption === currentQuestion.correctOption) setScore(s => s + 1);
  };

  const handleNextQuestion = () => {
    setSelectedOption(null);
    setIsAnswered(false);
    if (currentIndex < questions.length - 1) setCurrentIndex(c => c + 1);
    else setShowFinished(true);
  };

  const resetQuiz = () => {
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setScore(0);
    setShowFinished(false);
    setCurrentTab('home');
  };

  // FILTROS
  const filteredMaterials = selectedDiscipline === 'Todas' 
    ? materials 
    : materials.filter(m => m.discipline.trim().toLowerCase() === selectedDiscipline.trim().toLowerCase());

  return (
    <div className="min-h-screen bg-[#0F172A] text-slate-100 flex flex-col justify-center items-center p-0 sm:p-4 font-sans relative overflow-hidden">
      <div className="w-full max-w-md bg-[#1E293B] min-h-screen sm:min-h-[840px] sm:max-h-[850px] sm:rounded-3xl shadow-2xl flex flex-col justify-between overflow-hidden border border-slate-700/50 relative">
        
        {/* HEADER */}
        <header className="bg-[#1E293B]/90 backdrop-blur-md p-4 border-b border-slate-700/60 sticky top-0 z-20 flex justify-between items-center">
          <div className="flex items-center gap-2">
            <div className="bg-emerald-500/10 p-1.5 rounded-xl border border-emerald-500/20">
              <ShieldCheck className="w-5 h-5 text-emerald-400" />
            </div>
            <h1 className="text-lg font-black tracking-tight text-white uppercase">
              Aprova <span className="text-emerald-400">80</span>
            </h1>
          </div>
          <div className="flex items-center gap-1.5 bg-amber-500/10 text-amber-400 px-3 py-1 rounded-full text-xs font-bold border border-amber-500/20">
            <Flame className="w-4 h-4 fill-amber-400" />
            <span>5 dias</span>
          </div>
        </header>

        {/* CONTEÚDO PRINCIPAL */}
        <main className="p-4 flex-1 overflow-y-auto">
          {loading ? (
            <div className="flex flex-col items-center justify-center h-full py-20 text-slate-400">
              <div className="w-8 h-8 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin mb-4"></div>
              <span className="text-xs font-medium">Sincronizando com Supabase...</span>
            </div>
          ) : (
            <>
              {/* ABA HOME */}
              {!showFinished && currentTab === 'home' && (
                <div className="space-y-4">
                  <div className="bg-gradient-to-br from-emerald-500/20 to-teal-500/5 p-6 rounded-3xl border border-emerald-500/20 shadow-inner">
                    <h2 className="text-xl font-bold text-white mb-1">Olá, Recruta! 🫡</h2>
                    <p className="text-xs text-slate-400 mb-6 leading-relaxed">Você já completou 80% da meta de hoje. Mantenha a constância!</p>
                    <div className="grid grid-cols-2 gap-3">
                      <button onClick={() => setCurrentTab('materials')} className="bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold py-4 px-4 rounded-2xl text-xs flex flex-col items-center gap-2 transition-all shadow-lg shadow-emerald-500/20">
                        <FileText className="w-5 h-5" /> Materiais
                      </button>
                      <button onClick={() => setCurrentTab('quiz')} className="bg-slate-800 hover:bg-slate-700 text-white font-bold py-4 px-4 rounded-2xl text-xs flex flex-col items-center gap-2 border border-slate-700 transition-all">
                        <Zap className="w-5 h-5 text-emerald-400" /> Simulado
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* ABA MATERIAIS */}
              {!showFinished && currentTab === 'materials' && (
                <div className="space-y-4">
                  {/* SCROLL DE DISCIPLINAS */}
                  <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
                    {ALL_DISCIPLINES.map(disc => (
                      <button 
                        key={disc} 
                        onClick={() => setSelectedDiscipline(disc)} 
                        className={`px-4 py-2 rounded-xl text-[10px] font-bold whitespace-nowrap transition-all ${selectedDiscipline === disc ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20' : 'bg-slate-800 text-slate-400 hover:bg-slate-700'}`}
                      >
                        {disc}
                      </button>
                    ))}
                  </div>

                  {/* LISTA DE CARDS */}
                  <div className="space-y-3">
                    {filteredMaterials.length === 0 ? (
                      <div className="text-center py-16 bg-slate-800/30 rounded-3xl border border-slate-800">
                        <AlertTriangle className="w-8 h-8 text-slate-600 mx-auto mb-3" />
                        <p className="text-xs text-slate-500">Nenhum material de <b>{selectedDiscipline}</b> ainda.</p>
                      </div>
                    ) : (
                      filteredMaterials.map((mat) => (
                        <div key={mat.id} className="bg-slate-800/50 p-4 rounded-2xl border border-slate-700/50 flex items-center justify-between group hover:border-emerald-500/50 transition-all">
                          <div className="flex-1 min-w-0 pr-4">
                            <h3 className="text-xs font-bold text-slate-100 truncate mb-1.5">{mat.title}</h3>
                            <div className="flex gap-2">
                              <span className="text-[9px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md border border-emerald-500/10">
                                {mat.topic}
                              </span>
                              <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">{mat.type}</span>
                            </div>
                          </div>
                          <button 
                            onClick={() => setActiveMaterial(mat)} 
                            className="bg-slate-700 p-2.5 rounded-xl text-white group-hover:bg-emerald-500 group-hover:text-slate-950 transition-all"
                          >
                            <Eye className="w-5 h-5" />
                          </button>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}

              {/* ABA SIMULADO */}
              {!showFinished && currentTab === 'quiz' && (
                questions.length === 0 ? (
                  <div className="text-center py-20 text-slate-500">Aguardando questões...</div>
                ) : currentQuestion && (
                  <div className="flex flex-col h-full space-y-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="bg-emerald-500/10 text-emerald-400 text-[10px] font-black px-3 py-1 rounded-full border border-emerald-500/20 uppercase tracking-tighter">
                        {currentQuestion.discipline}
                      </span>
                      <span className="text-[10px] font-bold text-slate-500">{currentIndex + 1} / {questions.length}</span>
                    </div>

                    <div className="bg-slate-800/80 p-5 rounded-3xl border border-slate-700/50 shadow-inner">
                      <p className="text-xs sm:text-sm text-slate-200 leading-relaxed font-medium">{currentQuestion.statement}</p>
                    </div>

                    <div className="space-y-2.5">
                      {currentQuestion.options.map((opt) => {
                        const isSelected = selectedOption === opt.letter;
                        const isCorrect = opt.letter === currentQuestion.correctOption;
                        let style = "bg-slate-800/40 border-slate-700/60 text-slate-400";
                        
                        if (isAnswered) {
                          if (isCorrect) style = "bg-emerald-500/20 border-emerald-500 text-emerald-100 font-bold";
                          else if (isSelected) style = "bg-rose-500/20 border-rose-500 text-rose-100 font-bold";
                          else style = "bg-slate-800/10 border-slate-800 text-slate-700 opacity-50";
                        } else if (isSelected) {
                          style = "bg-emerald-500/10 border-emerald-500 text-white shadow-lg shadow-emerald-500/10";
                        }

                        return (
                          <button 
                            key={opt.letter} 
                            onClick={() => !isAnswered && setSelectedOption(opt.letter)}
                            className={`w-full text-left p-4 rounded-2xl border text-[11px] flex items-start gap-3 transition-all ${style}`}
                          >
                            <span className="shrink-0 w-6 h-6 rounded-lg bg-slate-900/50 flex items-center justify-center font-black text-[10px]">
                              {opt.letter}
                            </span>
                            <span className="pt-1">{opt.text}</span>
                          </button>
                        );
                      })}
                    </div>

                    {isAnswered && (
                      <div className="mt-4 p-5 rounded-2xl bg-slate-900/50 border border-slate-800/50 text-[11px] text-slate-400 leading-relaxed italic animate-in fade-in">
                        <b className="text-emerald-400 not-italic block mb-1">Gabarito Comentado:</b>
                        {currentQuestion.explanation}
                      </div>
                    )}

                    <div className="mt-auto pt-6 sticky bottom-0 bg-[#1E293B] pb-2">
                      {!isAnswered ? (
                        <button 
                          onClick={handleConfirmAnswer} 
                          disabled={!selectedOption} 
                          className="w-full bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-600 text-slate-950 font-black py-4 rounded-2xl text-xs uppercase shadow-lg shadow-emerald-500/20 transition-all"
                        >
                          Confirmar Resposta
                        </button>
                      ) : (
                        <button onClick={handleNextQuestion} className="w-full bg-white text-slate-950 font-black py-4 rounded-2xl text-xs uppercase flex items-center justify-center gap-2 shadow-lg transition-all">
                          Próxima Questão <ChevronRight className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                )
              )}

              {/* TELA FINAL QUIZ */}
              {showFinished && (
                <div className="text-center py-20 flex flex-col items-center">
                  <div className="w-20 h-20 bg-emerald-500/20 rounded-full flex items-center justify-center mb-6 border border-emerald-500/30">
                    <ShieldCheck className="w-10 h-10 text-emerald-400" />
                  </div>
                  <h2 className="text-2xl font-black mb-2">Simulado Concluído!</h2>
                  <p className="text-sm text-slate-400 mb-8">Você acertou <b className="text-emerald-400">{score}</b> de <b className="text-white">{questions.length}</b></p>
                  <button onClick={resetQuiz} className="w-full bg-emerald-500 text-slate-950 font-black py-4 rounded-2xl text-xs uppercase">Voltar ao Início</button>
                </div>
              )}
            </>
          )}
        </main>

        {/* VISUALIZADOR DE MATERIAL (MODAL) */}
        {activeMaterial && (
          <div className="absolute inset-0 bg-[#0F172A] z-50 flex flex-col">
            <div className="p-4 border-b border-slate-800 flex justify-between items-center bg-[#1E293B]">
              <div className="min-w-0 pr-4">
                <h3 className="text-xs font-bold truncate text-white">{activeMaterial.title}</h3>
                <p className="text-[10px] text-slate-400">{activeMaterial.discipline}</p>
              </div>
              <button onClick={() => setActiveMaterial(null)} className="p-2 bg-slate-800 rounded-xl hover:bg-rose-500/20 hover:text-rose-400 transition-colors">
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 bg-black">
              {activeMaterial.type === 'mapa' ? (
                <img src={activeMaterial.url} className="w-full h-full object-contain" alt="Mapa Mental" />
              ) : (
                <iframe src={activeMaterial.url} className="w-full h-full border-none" title="PDF Viewer" />
              )}
            </div>
          </div>
        )}

        {/* NAVEGAÇÃO INFERIOR */}
        <nav className="bg-[#1E293B] border-t border-slate-700/50 p-3 grid grid-cols-4 gap-1 sticky bottom-0 z-20">
          <button onClick={() => { setShowFinished(false); setCurrentTab('home'); }} className={`py-3 rounded-2xl flex flex-col items-center gap-1.5 transition-all ${currentTab === 'home' ? 'bg-emerald-500/10 text-emerald-400' : 'text-slate-500 hover:text-slate-300'}`}>
            <Home className="w-4 h-4" />
            <span className="text-[9px] font-bold">Início</span>
          </button>
          <button onClick={() => { setShowFinished(false); setCurrentTab('materials'); }} className={`py-3 rounded-2xl flex flex-col items-center gap-1.5 transition-all ${currentTab === 'materials' ? 'bg-emerald-500/10 text-emerald-400' : 'text-slate-500 hover:text-slate-300'}`}>
            <FileText className="w-4 h-4" />
            <span className="text-[9px] font-bold">Materiais</span>
          </button>
          <button onClick={() => { setShowFinished(false); setCurrentTab('quiz'); }} className={`py-3 rounded-2xl flex flex-col items-center gap-1.5 transition-all ${currentTab === 'quiz' ? 'bg-emerald-500/10 text-emerald-400' : 'text-slate-500 hover:text-slate-300'}`}>
            <Zap className="w-4 h-4" />
            <span className="text-[9px] font-bold">Simulado</span>
          </button>
          <button onClick={() => { setShowFinished(false); setCurrentTab('errors'); }} className={`py-3 rounded-2xl flex flex-col items-center gap-1.5 transition-all ${currentTab === 'errors' ? 'bg-emerald-500/10 text-emerald-400' : 'text-slate-500 hover:text-slate-300'}`}>
            <AlertTriangle className="w-4 h-4" />
            <span className="text-[9px] font-bold">Erros</span>
          </button>
        </nav>
      </div>
    </div>
  );
}