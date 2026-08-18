// Source: frontend.yaml → components.ScoreRadial

import React, { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import Svg, { Circle, Defs, LinearGradient, Stop } from "react-native-svg";
import { colors } from "../tokens/colors";
import { spacing } from "../tokens/spacing";
import { typography } from "../tokens/typography";

export interface ScoreRadialProps {
  score: number; // 0 to 100
  size?: number; // default 160
  strokeWidth?: number; // default 12
  compact?: boolean;
}

export const ScoreRadial: React.FC<ScoreRadialProps> = ({
  score,
  size = 160,
  strokeWidth = 12,
  compact = false,
}) => {
  const [displayScore, setDisplayScore] = useState<number>(0);

  // Animated countUp effect
  useEffect(() => {
    let start = 0;
    const duration = 1000;
    const stepTime = 20;
    const totalSteps = duration / stepTime;
    const increment = score / totalSteps;

    const timer = setInterval(() => {
      start += increment;
      if (start >= score) {
        setDisplayScore(score);
        clearInterval(timer);
      } else {
        setDisplayScore(Math.round(start));
      }
    }, stepTime);

    return () => clearInterval(timer);
  }, [score]);

  // Determine risk level & status text
  const riskLevel = score >= 70 ? "critical" : score >= 35 ? "warning" : "safe";
  const statusText = {
    critical: "Yüksek Risk",
    warning: "Orta / Dikkat",
    safe: "Güvenli Sözleşme",
  }[riskLevel];

  const statusColor = {
    critical: colors.risk.critical.base.light,
    warning: colors.risk.warning.base.light,
    safe: colors.risk.safe.base.light,
  }[riskLevel];

  const gradientStops = {
    critical: ["#ef4444", "#f59e0b"],
    warning: ["#f59e0b", "#f97316"],
    safe: ["#0284c7", "#22c55e"],
  }[riskLevel];

  const radiusVal = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radiusVal;
  const strokeDashoffset = circumference - (circumference * displayScore) / 100;

  if (compact) {
    return (
      <View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
        <Svg width={size} height={size}>
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radiusVal}
            stroke={colors.surface.inset.light}
            strokeWidth={strokeWidth}
            fill="none"
          />
          <Circle
            cx={size / 2}
            cy={size / 2}
            r={radiusVal}
            stroke={statusColor}
            strokeWidth={strokeWidth}
            strokeDasharray={`${circumference} ${circumference}`}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="none"
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        </Svg>
        <Text style={{ position: "absolute", fontWeight: "700", fontSize: 12, color: colors.text.primary.light }}>
          {displayScore}
        </Text>
      </View>
    );
  }

  const outerSize = 180;
  const outerRadius = (outerSize - 2) / 2;

  return (
    <View style={styles.wrapper}>
      {/* Outer Rotating Ring */}
      <Svg width={outerSize} height={outerSize} style={styles.outerSvg}>
        <Circle
          cx={outerSize / 2}
          cy={outerSize / 2}
          r={outerRadius}
          stroke="rgba(0,0,0,0.06)"
          strokeWidth={1}
          strokeDasharray="4 8"
          fill="none"
        />
      </Svg>

      {/* Main Score Gauge */}
      <Svg width={size} height={size} style={styles.mainSvg}>
        <Defs>
          <LinearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <Stop offset="0%" stopColor={gradientStops[0]} />
            <Stop offset="100%" stopColor={gradientStops[1]} />
          </LinearGradient>
        </Defs>

        {/* Background Track */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radiusVal}
          stroke={colors.surface.inset.light}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          fill="none"
        />

        {/* Active Progress */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radiusVal}
          stroke="url(#scoreGradient)"
          strokeWidth={strokeWidth}
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="none"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>

      {/* Center Content */}
      <View style={styles.centerContent}>
        <Text style={styles.scoreValue}>{displayScore}</Text>
        <Text style={styles.scoreLabel}>RİSK PUANI</Text>
        <Text style={[styles.statusText, { color: statusColor }]}>{statusText}</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  wrapper: {
    width: 180,
    height: 180,
    alignItems: "center",
    justifyContent: "center",
  },
  outerSvg: {
    position: "absolute",
  },
  mainSvg: {
    position: "absolute",
  },
  centerContent: {
    alignItems: "center",
    justifyContent: "center",
  },
  scoreValue: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.display.sizePx,
    fontWeight: "700",
    color: colors.text.primary.light,
    lineHeight: typography.scale.display.sizePx,
  },
  scoreLabel: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.caption.sizePx,
    color: colors.text.secondary.light,
    marginTop: spacing.scale.xxs,
    fontWeight: "600",
    letterSpacing: 0.08,
  },
  statusText: {
    fontFamily: typography.fontFamily.sans,
    fontSize: typography.scale.body_s.sizePx,
    fontWeight: "600",
    marginTop: spacing.scale.xs,
  },
});
