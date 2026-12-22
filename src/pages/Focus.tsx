import { AnimatePresence, LazyMotion, domAnimation } from 'framer-motion';

import { BreakthroughOverlay } from '../components/BreakthroughOverlay';
import { IdleScreen } from '../components/IdleScreen';
import { ResultScreen } from '../components/ResultScreen';
import { TimerScreen } from '../components/TimerScreen';
import { realmColor } from '../constants/theme';
import { realmProgress } from '../engine/cultivation';
import { useStore } from '../store/useStore';

/**
 * 闭关页（首页）。
 * 待机 / 计时 / 结算三态，突破动画先于结算页播放。
 */
export function Focus() {
  const phase = useStore((s) => s.phase);
  const lastResult = useStore((s) => s.lastResult);
  const totalE = useStore((s) => s.user.totalE);
  const soundEnabled = useStore((s) => s.user.settings.soundEnabled);
  const finishBreakthroughs = useStore((s) => s.finishBreakthroughs);

  const { current } = realmProgress(totalE);
  const color = realmColor(current?.realm ?? null);
  // 有突破就先播动画，播完再露出结算页。直接由状态推导，不走 effect，
  // 免得结算页抢先挂载一帧、把出关的磬声提前敲响。
  const breakthroughs =
    phase === 'result' ? (lastResult?.breakthroughs ?? []) : [];
  const showingBreakthrough = breakthroughs.length > 0;

  return (
    <div
      className="flex flex-1 flex-col"
      style={{ ['--realm-color' as string]: color }}
    >
      {phase === 'running' && <TimerScreen />}

      {phase === 'idle' && <IdleScreen />}

      {phase === 'result' && lastResult && !showingBreakthrough && (
        <ResultScreen result={lastResult} />
      )}

      {/* 只用到基础动画，不必打包拖拽与布局动画那部分代码 */}
      <LazyMotion features={domAnimation} strict>
        <AnimatePresence>
          {showingBreakthrough && (
            <BreakthroughOverlay
              stages={breakthroughs}
              soundEnabled={soundEnabled}
              onDone={finishBreakthroughs}
            />
          )}
        </AnimatePresence>
      </LazyMotion>
    </div>
  );
}
