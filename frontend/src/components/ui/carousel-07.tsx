import {
  animate,
  motion,
  useMotionValue,
  useTransform,
  type MotionValue,
} from "motion/react";
import type { ComponentType } from "react";
import { useEffect, useMemo, useRef, useState } from "react";

export type CarouselModule = {
  name: string;
  path: string;
  icon: ComponentType<{ size?: number; strokeWidth?: number; className?: string }>;
};

type CarouselStackedProps = {
  items: CarouselModule[];
  activePath: string;
  onSelect: (path: string) => void;
  collapsed?: boolean;
};

type CarouselConfig = {
  xMultiplier: number;
  wheelSensitivity: number;
  yMultiplier: number;
  rotationMultiplier: number;
  scaleReduction: number;
  cardWidth: number;
  cardHeight: number;
};

function getCarouselConfig(containerWidth: number, viewportWidth: number, collapsed: boolean): CarouselConfig {
  const base = viewportWidth < 640
    ? { spacing: 105, cardWidth: 176, cardHeight: 224, yMultiplier: 18, rotationMultiplier: 7, scaleReduction: 0.08 }
    : viewportWidth < 1024
      ? { spacing: 160, cardWidth: 224, cardHeight: 320, yMultiplier: 22, rotationMultiplier: 8, scaleReduction: 0.09 }
      : { spacing: 220, cardWidth: 256, cardHeight: 384, yMultiplier: 24, rotationMultiplier: 9, scaleReduction: 0.1 };
  const cardWidth = Math.min(base.cardWidth, Math.max(1, containerWidth * 0.72));
  const cardHeight = collapsed
    ? Math.min(base.cardHeight, cardWidth * 1.45)
    : base.cardHeight;
  const maxVisibleRotation = (base.rotationMultiplier * 2 * Math.PI) / 180;
  const visibleScale = 1 - Math.min(0.45, 2 * base.scaleReduction);
  const rotatedCardWidth = (
    cardWidth * Math.cos(maxVisibleRotation)
    + cardHeight * Math.sin(maxVisibleRotation)
  ) * visibleScale;

  return {
    xMultiplier: Math.max(0, Math.min(base.spacing, (containerWidth - rotatedCardWidth - 16) / 4)),
    wheelSensitivity: base.spacing,
    yMultiplier: base.yMultiplier,
    rotationMultiplier: base.rotationMultiplier,
    scaleReduction: base.scaleReduction,
    cardWidth,
    cardHeight,
  };
}

export default function CarouselStacked({ items, activePath, onSelect, collapsed = false }: CarouselStackedProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const progress = useMotionValue(0);
  const [windowWidth, setWindowWidth] = useState(1024);
  const [containerWidth, setContainerWidth] = useState(0);
  const resizeFrame = useRef<number | null>(null);
  const wheelProgress = useRef(0);
  const wheelTimeout = useRef<number | null>(null);
  const progressAnimation = useRef<ReturnType<typeof animate> | null>(null);
  const activeIndex = Math.max(0, items.findIndex((item) => item.path === activePath));
  const [selectedIndex, setSelectedIndex] = useState(activeIndex);
  const config = useMemo(
    () => getCarouselConfig(containerWidth || windowWidth, windowWidth, collapsed),
    [collapsed, containerWidth, windowWidth],
  );

  useEffect(() => {
    const updateDimensions = () => {
      setWindowWidth(window.innerWidth);
      if (containerRef.current) setContainerWidth(containerRef.current.clientWidth);
    };
    updateDimensions();
    const handleResize = () => {
      if (resizeFrame.current !== null) window.cancelAnimationFrame(resizeFrame.current);
      resizeFrame.current = window.requestAnimationFrame(() => {
        resizeFrame.current = window.requestAnimationFrame(() => {
          updateDimensions();
          resizeFrame.current = null;
        });
      });
    };
    window.addEventListener("resize", handleResize);
    return () => {
      window.removeEventListener("resize", handleResize);
      if (resizeFrame.current !== null) window.cancelAnimationFrame(resizeFrame.current);
    };
  }, []);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const onWheel = (event: globalThis.WheelEvent) => handleWheel(event);
    container.addEventListener("wheel", onWheel, { passive: false });
    return () => container.removeEventListener("wheel", onWheel);
  }, [config.wheelSensitivity, items.length]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const observer = new ResizeObserver(([entry]) => {
      setContainerWidth(entry.contentRect.width);
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    progressAnimation.current?.stop();
    progressAnimation.current = animate(progress, activeIndex, { type: "spring", stiffness: 220, damping: 28, mass: 0.9 });
    wheelProgress.current = activeIndex;
    setSelectedIndex(activeIndex);
  }, [activeIndex, progress]);

  useEffect(() => () => {
    if (wheelTimeout.current !== null) window.clearTimeout(wheelTimeout.current);
    progressAnimation.current?.stop();
  }, []);

  function wrapIndex(index: number) {
    return (index % items.length + items.length) % items.length;
  }

  function handleWheel(event: globalThis.WheelEvent) {
    if (event.ctrlKey) return;
    const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
    if (Math.abs(delta) < 1 || config.wheelSensitivity === 0) return;
    event.preventDefault();
    progressAnimation.current?.stop();
    progressAnimation.current = null;
    wheelProgress.current += delta / config.wheelSensitivity;
    progress.set(wheelProgress.current);
    const nextIndex = wrapIndex(Math.round(wheelProgress.current));
    setSelectedIndex(nextIndex);
    if (wheelTimeout.current) window.clearTimeout(wheelTimeout.current);
    wheelTimeout.current = window.setTimeout(() => {
      const target = Math.round(wheelProgress.current);
      wheelProgress.current = target;
      progressAnimation.current?.stop();
      progressAnimation.current = animate(progress, target, { type: "spring", stiffness: 200, damping: 30, mass: 1 });
      setSelectedIndex(wrapIndex(target));
      wheelTimeout.current = null;
    }, 120);
  }

  return (
    <div ref={containerRef} data-carousel-stack="true" className={`relative isolate flex w-full select-none items-center justify-center overflow-hidden overscroll-contain ${collapsed ? "h-[290px]" : "h-[390px]"}`}>
      {items.map((item, index) => (
        <CarouselCard
          key={item.path}
          item={item}
          index={index}
          total={items.length}
          progress={progress}
          config={config}
          active={index === selectedIndex}
          collapsed={collapsed}
          cardWidth={config.cardWidth}
          cardHeight={config.cardHeight}
          onSelect={() => onSelect(item.path)}
        />
      ))}
    </div>
  );
}

type CarouselCardProps = {
  item: CarouselModule;
  index: number;
  total: number;
  progress: MotionValue<number>;
  config: CarouselConfig;
  active: boolean;
  collapsed: boolean;
  cardWidth: number;
  cardHeight: number;
  onSelect: () => void;
};

function CarouselCard({ item, index, total, progress, config, active, collapsed, cardWidth, cardHeight, onSelect }: CarouselCardProps) {
  const offset = useTransform(progress, (value) => {
    let difference = (index - value) % total;
    if (difference > total / 2) difference -= total;
    if (difference < -total / 2) difference += total;
    return difference;
  });
  const x = useTransform(offset, (value) => value * config.xMultiplier);
  const y = useTransform(offset, (value) => Math.abs(value) * config.yMultiplier);
  const rotate = useTransform(offset, (value) => value * config.rotationMultiplier);
  const scale = useTransform(offset, (value) => 1 - Math.min(0.45, Math.abs(value) * config.scaleReduction));
  const opacity = useTransform(offset, [-2.5, -1.7, 0, 1.7, 2.5], [0, 0.72, 1, 0.72, 0]);
  const zIndex = useTransform(offset, (value) => Math.round(100 - Math.abs(value) * 10));
  const Icon = item.icon;

  return (
    <motion.button
      type="button"
      onClick={onSelect}
      style={{ x, y, rotate, scale, opacity, zIndex: active ? 101 : zIndex, pointerEvents: active ? "auto" : "none", width: cardWidth, height: cardHeight }}
      aria-current={active ? "page" : undefined}
      disabled={!active}
      data-module-index={index}
      className={`module-art-card group absolute flex flex-col justify-between overflow-hidden rounded-[24px] border text-left text-white transition-shadow ${collapsed ? "p-1.5 sm:p-2" : "p-4 sm:p-5 lg:p-6"} ${active ? "cursor-pointer border-[#f0c39b] shadow-2xl shadow-[#a65c3b]/30" : "border-white/70 shadow-xl shadow-[#79533d]/20"}`}
    >
      <div className="module-art-card__background absolute inset-0 transition-transform duration-700 group-hover:scale-105" aria-hidden="true" />
      <div className="module-art-card__shade absolute inset-0" aria-hidden="true" />
      <div className="module-art-scene absolute inset-x-0 top-1/4 flex justify-center" aria-hidden="true">
        <div className="module-art-object">
          <span className="module-art-object__core" />
          <span className="module-art-object__detail" />
          <span className="module-art-object__accent" />
        </div>
      </div>
      <div className="relative flex items-start justify-between">
        <span className={`flex items-center justify-center rounded-2xl bg-white/20 text-white backdrop-blur-sm ${collapsed ? "h-8 w-8" : "h-11 w-11"}`}><Icon size={collapsed ? 15 : 20} strokeWidth={1.8} /></span>
        {!collapsed && <span className="rounded-full bg-white/95 px-2.5 py-1 text-[9px] font-bold uppercase tracking-[0.14em] text-black sm:text-[10px]">0{index + 1}</span>}
      </div>
      {!collapsed && <div className="relative">
        <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-white/70">Studify module</p>
        <p className="mt-1 text-xl font-bold leading-tight sm:text-2xl">{item.name}</p>
        <div className="mt-4 h-1 w-12 rounded-full bg-white/80" />
      </div>}
    </motion.button>
  );
}
