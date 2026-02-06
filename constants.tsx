
import { Scene, SceneType, SceneStatus } from './types';

export const SCENES: Scene[] = [
  {
    id: SceneType.BUREAUCRACY,
    type: SceneType.BUREAUCRACY,
    title: 'O Peso da Burocracia',
    timecode: '00:00 - 00:05',
    style: 'Noir Burocrático',
    concept: 'A frieza da insegurança jurídica.',
    description: 'Helena em um escritório escuro, cercada por pilhas de papéis e notas fiscais.',
    prompt: 'Cinematic wide shot of a stressed woman named Helena in a dark, cold, monochromatic gray office. She is overwhelmed by massive piles of white papers and fiscal notes on her desk. High contrast, bureaucratic noir style, subtle shaky camera to convey instability, 1080p.',
    status: SceneStatus.DRAFT,
    comments: [],
    versions: [],
    activeVersionId: ''
  },
  {
    id: SceneType.THE_TURN,
    type: SceneType.THE_TURN,
    title: 'A Virada (A Entrada da Luz)',
    timecode: '00:05 - 00:09',
    style: 'Transição Prática',
    concept: 'O calor da tecnologia assistiva.',
    description: 'Helena respira. A luz muda de fria para quente enquanto ela olha para a tela.',
    prompt: 'A close-up of Helena in her office. The lighting shifts dramatically from a cold blue-gray fluorescent hard light to a warm, golden soft light. She takes a deep breath of relief as she looks at a glowing digital screen. Cinematic transition, 1080p.',
    status: SceneStatus.DRAFT,
    comments: [],
    versions: [],
    activeVersionId: ''
  },
  {
    id: SceneType.REAL_WORLD,
    type: SceneType.REAL_WORLD,
    title: 'O Mundo Real',
    timecode: '00:34 - 00:46',
    style: 'Documentário Premium',
    concept: 'A prova de existência.',
    description: 'Um micro-ônibus adaptado estacionado em um pátio ensolarado.',
    prompt: 'Premium documentary style shot of a modern white disability-accessible micro-bus parked in a sunny plaza. Golden hour lighting with long shadows, cinematic camera movement, high resolution 1080p.',
    status: SceneStatus.DRAFT,
    comments: [],
    versions: [],
    activeVersionId: ''
  },
  {
    id: SceneType.HUMAN_IMPACT,
    type: SceneType.HUMAN_IMPACT,
    title: 'O Impacto Humano',
    timecode: '00:52 - 01:08',
    style: 'Ética Visual',
    concept: 'Saúde e superação.',
    description: 'Profissional de saúde sorrindo com paciente em clínica clara.',
    prompt: 'Heartwarming cinematic shot of a smiling female health professional assisting an elderly woman in a bright, clean rehabilitation clinic. Natural soft light, focusing on the strength and dignity of the human connection, 1080p.',
    status: SceneStatus.DRAFT,
    comments: [],
    versions: [],
    activeVersionId: ''
  },
  {
    id: SceneType.GRAND_FINALE,
    type: SceneType.GRAND_FINALE,
    title: 'Grand Finale: Escala',
    timecode: '00:54 - 01:00',
    style: 'Estável/Fixa',
    concept: 'História nacional.',
    description: 'Helena confiante com overlays de dados digitais.',
    prompt: 'A confident, professional woman standing in a modern architectural hall. Golden digital overlays float in the air around her showing numbers and statistics. Stable cinematic shot, high production value, institutional security feel, 1080p.',
    status: SceneStatus.DRAFT,
    comments: [],
    versions: [],
    activeVersionId: ''
  }
];

export const COLORS = {
  navy: '#1A2B4C',
  gold: '#D4AF37',
  gray: '#F3F4F6',
  error: '#EF4444',
};
