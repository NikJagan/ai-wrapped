/**
 * FlipCardStack Component
 *
 * Original concept and design by: Yahya
 * Source: https://www.framer.com/marketplace/components/flipcard-component/
 * Modified and optimized for this project
 */

"use client";

import {
  useState,
  useCallback,
  useMemo,
  ReactNode,
  forwardRef,
  useImperativeHandle,
  useRef,
  useEffect,
  memo,
} from "react";
import { motion, type PanInfo } from "framer-motion";

export interface FlipCardNode {
  node: ReactNode;
  key?: string | number;
}

export interface FlipCardStackProps {
  items: FlipCardNode[];
  cardWidth?: number;
  cardHeight?: number;
  itemBaseWidth?: number;
  itemBaseHeight?: number;
  stackOffset?: number;
  stackRotation?: number;
  dragThreshold?: number;
  borderRadius?: number;
  shadowIntensity?: number;
  className?: string;
  maxVisibleCards?: number;
}

export interface FlipCardStackHandle {
  showNextCard: () => void;
  showPreviousCard: () => void;
}

// Memoized individual card component for performance
const StackCard = memo(function StackCard({
  item,
  index,
  isTopCard,
  positionFromTop,
  cardWidth,
  cardHeight,
  itemBaseWidth,
  itemBaseHeight,
  borderRadius,
  shadowIntensity,
  stackOffset,
  stackRotation,
  onDragEnd,
}: {
  item: FlipCardNode;
  index: number;
  isTopCard: boolean;
  positionFromTop: number;
  cardWidth: number;
  cardHeight: number;
  itemBaseWidth: number;
  itemBaseHeight: number;
  borderRadius: number;
  shadowIntensity: number;
  stackOffset: number;
  stackRotation: number;
  onDragEnd: (
    event: MouseEvent | TouchEvent | PointerEvent,
    info: PanInfo
  ) => void;
}) {
  // Pre-calculate transform values
  const horizontalOffset =
    positionFromTop === 0
      ? 0
      : (positionFromTop % 2 === 0 ? 1 : -1) * positionFromTop * 7;

  const yOffset = -positionFromTop * stackOffset;
  const rotation = positionFromTop * stackRotation * 2;
  const scale = 1 - positionFromTop * 0.02;
  const shadowDepth = 3 + positionFromTop * 1.5;
  const shadowBlur = 6 + positionFromTop * 2.5;

  // Scale factors for inner content
  const scaleX = cardWidth / itemBaseWidth;
  const scaleY = cardHeight / itemBaseHeight;

  // zIndex based on position from top (top card = highest)
  const zIndex = 100 - positionFromTop;

  return (
    <motion.div
      id={isTopCard ? "top-card-to-export" : undefined}
      data-card-index={index}
      layout={false}
      initial={false}
      animate={{
        x: horizontalOffset,
        y: yOffset,
        rotate: rotation,
        scale,
        zIndex,
      }}
      transition={{
        type: "spring",
        damping: 28,
        stiffness: 300,
        mass: 0.4,
      }}
      whileDrag={{ scale: 1.02, rotate: 0 }}
      drag={isTopCard}
      dragConstraints={{ top: -150, bottom: 150, left: -150, right: 150 }}
      dragElastic={0.15}
      dragMomentum={false}
      dragSnapToOrigin
      onDragEnd={onDragEnd}
      whileHover={isTopCard ? { scale: 1.015 } : undefined}
      className="absolute overflow-hidden"
      style={{
        width: cardWidth,
        height: cardHeight,
        borderRadius,
        cursor: isTopCard ? "grab" : "default",
        boxShadow: `0px ${shadowDepth}px ${shadowBlur}px rgba(0, 0, 0, ${shadowIntensity})`,
        transformOrigin: "center center",
        // Only use will-change on top cards to avoid GPU memory bloat
        willChange: isTopCard ? "transform" : "auto",
        contain: "layout style paint",
      }}
    >
      <div
        style={{
          width: itemBaseWidth,
          height: itemBaseHeight,
          transform: `scale(${scaleX}, ${scaleY})`,
          transformOrigin: "top left",
          borderRadius,
        }}
      >
        {item.node}
      </div>
    </motion.div>
  );
});

export const FlipCardStack = forwardRef<
  FlipCardStackHandle,
  FlipCardStackProps
>(function FlipCardStack(
  {
    items,
    cardWidth = 300,
    cardHeight = 400,
    itemBaseWidth = 400,
    itemBaseHeight = 600,
    stackOffset = 8,
    stackRotation = 2,
    dragThreshold = 80,
    borderRadius = 16,
    shadowIntensity = 0.2,
    className,
    maxVisibleCards = 5,
  }: FlipCardStackProps,
  ref
) {
  // Use rotation index instead of reordering array
  // topIndex points to which item in the original array is currently on top
  const [topIndex, setTopIndex] = useState(items.length - 1);
  const prevItemsLengthRef = useRef(items.length);

  // Reset when items length changes
  useEffect(() => {
    if (prevItemsLengthRef.current !== items.length) {
      setTopIndex(items.length - 1);
      prevItemsLengthRef.current = items.length;
    }
  }, [items.length]);

  // Helper to get card index with wrapping
  const getCardIndex = useCallback(
    (offset: number, total: number, top: number) => {
      return (((top - offset) % total) + total) % total;
    },
    []
  );

  const showNextCard = useCallback(() => {
    if (items.length <= 1) return;
    // Rotate to previous item (moves current top to bottom visually)
    setTopIndex((prev) => (prev - 1 + items.length) % items.length);
  }, [items.length]);

  const showPreviousCard = useCallback(() => {
    if (items.length <= 1) return;
    // Rotate to next item (moves bottom to top visually)
    setTopIndex((prev) => (prev + 1) % items.length);
  }, [items.length]);

  useImperativeHandle(ref, () => ({ showNextCard, showPreviousCard }), [
    showNextCard,
    showPreviousCard,
  ]);

  // Create drag handler - moves current top card to bottom
  const handleDragEnd = useCallback(
    (event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) => {
      const dragDistance = Math.abs(info.offset.x) + Math.abs(info.offset.y);
      const velocity = Math.abs(info.velocity.x) + Math.abs(info.velocity.y);

      if (dragDistance > dragThreshold || velocity > 800) {
        showNextCard();
      }
    },
    [dragThreshold, showNextCard]
  );

  // Calculate visible cards based on rotation index
  const visibleCards = useMemo(() => {
    const totalCards = items.length;
    if (totalCards === 0) return [];

    const visible: Array<{
      cardIndex: number;
      item: FlipCardNode;
      isTopCard: boolean;
      positionFromTop: number;
    }> = [];

    // Build visible cards from bottom of stack to top
    const numVisible = Math.min(maxVisibleCards, totalCards);

    for (let posFromTop = numVisible - 1; posFromTop >= 0; posFromTop--) {
      const cardIndex = getCardIndex(posFromTop, totalCards, topIndex);
      visible.push({
        cardIndex,
        item: items[cardIndex],
        isTopCard: posFromTop === 0,
        positionFromTop: posFromTop,
      });
    }

    return visible;
  }, [items, topIndex, maxVisibleCards, getCardIndex]);

  if (items.length === 0) {
    return (
      <div
        className="flex items-center justify-center border-2 border-dashed border-muted-foreground/30 rounded-2xl"
        style={{ width: cardWidth, height: cardHeight }}
      >
        <p className="text-muted-foreground text-sm text-center px-4">
          Add cards to create your flip stack
        </p>
      </div>
    );
  }

  return (
    <div
      className={"relative " + (className ?? "")}
      style={{
        width: cardWidth,
        height: cardHeight,
        perspective: "1000px",
      }}
    >
      {visibleCards.map(({ cardIndex, item, isTopCard, positionFromTop }) => (
        <StackCard
          key={item.key ?? `flip-card-${cardIndex}`}
          item={item}
          index={cardIndex}
          isTopCard={isTopCard}
          positionFromTop={positionFromTop}
          cardWidth={cardWidth}
          cardHeight={cardHeight}
          itemBaseWidth={itemBaseWidth}
          itemBaseHeight={itemBaseHeight}
          borderRadius={borderRadius}
          shadowIntensity={shadowIntensity}
          stackOffset={stackOffset}
          stackRotation={stackRotation}
          onDragEnd={handleDragEnd}
        />
      ))}
    </div>
  );
});
