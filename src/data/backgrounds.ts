import { VirtualBackground } from '../types';
import libraryImg from '../assets/images/background_library_1788760194839.jpg';
import scienceLabImg from '../assets/images/background_science_lab_1788760211780.jpg';
import outerSpaceImg from '../assets/images/background_outer_space_1788760224953.jpg';

export const VIRTUAL_BACKGROUNDS: VirtualBackground[] = [
  {
    id: 'default',
    name: 'Default Studio',
    bnName: 'ডিফল্ট স্টুডিও',
    prompt: 'Clean professional studio'
  },
  {
    id: 'library',
    name: 'Academic Library',
    bnName: 'অ্যাকাডেমিক লাইব্রেরি',
    imageUrl: libraryImg,
    prompt: 'High-end academic library with wooden bookshelves'
  },
  {
    id: 'science-lab',
    name: 'Research Lab',
    bnName: 'রিসার্চ ল্যাব',
    imageUrl: scienceLabImg,
    prompt: 'Futuristic high-tech science laboratory'
  },
  {
    id: 'outer-space',
    name: 'Deep Space',
    bnName: 'মহাকাশ',
    imageUrl: outerSpaceImg,
    prompt: 'Breathtaking view of deep space from a starship'
  }
];
