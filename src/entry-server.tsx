import { renderToString } from 'react-dom/server';
import { StaticRouter } from 'react-router';
import { AppView } from './App';

export function render(pathname: string): string {
  return renderToString(
    <StaticRouter location={pathname}>
      <AppView />
    </StaticRouter>
  );
}
