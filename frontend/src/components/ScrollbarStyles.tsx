import { GlobalStyles } from '@mui/material';
import { alpha } from '@mui/material/styles';

/**
 * Полосы прокрутки для всего приложения (сайт и админка): тонкие, скруглённые, в цвет темы, без стрелок.
 * Действует и на выпадающие списки, окна и панели.
 */
export default function ScrollbarStyles() {
  return (
    <GlobalStyles
      styles={(t) => {
        const thumb = alpha(t.palette.primary.main, 0.35);
        const thumbHover = alpha(t.palette.primary.main, 0.6);
        return {
          // Chrome, Edge, Safari: тонкая полоса, скруглённый ползунок, без стрелок.
          // Стандартные scrollbar-width/color здесь не задаём — в Chrome они отключают эти стили.
          '*::-webkit-scrollbar': { width: 10, height: 10 },
          '*::-webkit-scrollbar-track': { background: 'transparent' },
          '*::-webkit-scrollbar-thumb': {
            backgroundColor: thumb,
            borderRadius: 999,
            // прозрачная рамка = отступ от краёв, ползунок выглядит тоньше
            border: '3px solid transparent',
            backgroundClip: 'content-box',
          },
          '*::-webkit-scrollbar-thumb:hover': { backgroundColor: thumbHover },
          '*::-webkit-scrollbar-button': { display: 'none', width: 0, height: 0 },
          '*::-webkit-scrollbar-corner': { background: 'transparent' },
          // Firefox понимает только стандартные свойства
          '@supports (-moz-appearance: none)': {
            '*': { scrollbarWidth: 'thin', scrollbarColor: `${thumb} transparent` },
          },
          // Главная прокрутка страницы — без видимой полосы (колесо, тачпад и палец работают как обычно).
          // Полосы внутри блоков (боковая колонка, списки, окна) остаются.
          html: { scrollbarWidth: 'none' },
          'html::-webkit-scrollbar, body::-webkit-scrollbar': { display: 'none', width: 0, height: 0 },
        };
      }}
    />
  );
}
