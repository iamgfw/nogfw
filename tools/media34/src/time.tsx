// 镜头内时间映射：场景与组件统一用 useF() 取「原动画帧」，Main 按每镜 map 注入映射
import React, {createContext, useContext} from 'react';
import {useCurrentFrame} from 'remotion';

const Ctx = createContext<(f: number) => number>((f) => f);
export const TimeMap: React.FC<{fn: (f: number) => number; children: React.ReactNode}> = ({fn, children}) => <Ctx.Provider value={fn}>{children}</Ctx.Provider>;
export const useF = () => {
  const fn = useContext(Ctx);
  return fn(useCurrentFrame());
};
