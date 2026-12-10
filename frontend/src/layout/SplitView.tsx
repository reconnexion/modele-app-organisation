import type { ReactNode } from 'react';
import { useOutlet } from 'react-router';
import { Grid } from 'antd';

export const TABS_HEIGHT = 46;

// The list on the left, the show/edit/create routes of the resource in a panel on the right
const SplitView = ({ list }: { list: ReactNode }) => {
  // Unknown on the first render: the same elements must be rendered whatever the screen, or the list would be
  // mounted again (and its data loaded again) once the breakpoints are known
  const isMobile = Grid.useBreakpoint().md === false;
  const panel = useOutlet();

  return (
    <div style={{ display: 'flex', flex: 1, minHeight: isMobile ? undefined : 0 }}>
      <div
        style={{
          flex: 7,
          minWidth: 0,
          padding: isMobile ? 16 : 24,
          display: isMobile && panel ? 'none' : undefined,
          overflowY: isMobile ? undefined : 'auto'
        }}
      >
        {list}
      </div>
      {(!isMobile || panel) && (
        <div
          style={{
            flex: 5,
            minWidth: 0,
            background: '#f0f0f0',
            borderLeft: isMobile ? undefined : '1px solid #e0e0e0',
            overflowY: isMobile ? undefined : 'auto',
            padding: 16
          }}
        >
          {panel}
        </div>
      )}
    </div>
  );
};

export default SplitView;
