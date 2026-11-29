import React, { useEffect, useState } from "react";
import { Image, Pressable, StyleSheet, Text, View } from "react-native";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useAuth } from "@/entities/session";
import { useGamification } from "@/entities/gamification";
import type { RootStackParamList } from "@/app/navigation/RootNavigator";
import { colors, fonts, radius } from "@/shared/config/theme";
import { Logo } from "@/shared/ui/Logo";
import { getUserInitials } from "@/shared/lib/userInitials";

const XP_PER_LEVEL = 100;

export interface AppTopBarProps {
  title: string;
  showBack?: boolean;
  onBack?: () => void;
  showAvatar?: boolean;
}

export function AppTopBar({
  title,
  showBack = false,
  onBack,
  showAvatar = true,
}: AppTopBarProps) {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { user } = useAuth();
  const { totalXp, currentLevel, currentStreak, isLoading } = useGamification();
  const [hasImageError, setHasImageError] = useState(false);

  useEffect(() => {
    setHasImageError(false);
  }, [user?.image]);
  const initials = getUserInitials(user?.name, user?.email);

  const levelStartXp = (currentLevel - 1) * XP_PER_LEVEL;
  const nextLevelXp = currentLevel * XP_PER_LEVEL;
  const progress = Math.min(
    1,
    Math.max(0, (totalXp - levelStartXp) / (nextLevelXp - levelStartXp)),
  );

  const handleBack = () => {
    if (onBack) {
      onBack();
      return;
    }
    navigation.goBack();
  };

  return (
    <View style={styles.wrapper}>
      <View style={styles.row}>
        <View style={styles.left}>
          {showBack ? (
            <Pressable
              accessibilityLabel="Voltar"
              accessibilityRole="button"
              hitSlop={6}
              onPress={handleBack}
              style={({ pressed }) => [styles.backButton, pressed && styles.pressed]}
            >
              <Feather name="chevron-left" size={20} color={colors.textPrimary} />
            </Pressable>
          ) : (
            <Logo size={30} showWordmark={false} />
          )}
          <Text style={styles.title} numberOfLines={1} ellipsizeMode="tail">
            {title}
          </Text>
        </View>

        <View style={styles.right}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Ver ofensiva de ${currentStreak} dias`}
            hitSlop={6}
            onPress={() => navigation.navigate("Streak")}
            style={({ pressed }) => [styles.metricPill, pressed && styles.pressed]}
          >
            <MaterialCommunityIcons name="fire" size={14} color={colors.flame} />
            <Text style={styles.streakText}>{currentStreak}</Text>
          </Pressable>

          <View
            accessibilityLabel={`Nível ${currentLevel}, ${totalXp} XP`}
            style={styles.metricPill}
          >
            <MaterialCommunityIcons
              name="lightning-bolt"
              size={14}
              color={colors.primary}
            />
            <Text style={styles.xpText}>{isLoading ? "…" : `${totalXp} XP`}</Text>
          </View>

          {showAvatar ? (
            <Pressable
              accessibilityLabel="Meu Perfil"
              accessibilityRole="button"
              hitSlop={6}
              onPress={() => navigation.navigate("Home", { tab: "profile" })}
              style={({ pressed }) => [styles.avatar, pressed && styles.pressed]}
            >
              {user?.image && !hasImageError ? (
                <Image
                  source={{ uri: user.image }}
                  style={styles.avatarImage}
                  onError={() => setHasImageError(true)}
                />
              ) : initials ? (
                <Text style={styles.avatarText}>{initials}</Text>
              ) : (
                <Feather name="user" size={16} color={colors.textOnPrimary} />
              )}
            </Pressable>
          ) : null}
        </View>
      </View>

      <View
        accessibilityRole="progressbar"
        accessibilityLabel={`Progresso do nível ${currentLevel}`}
        accessibilityValue={{ min: 0, max: 100, now: Math.round(progress * 100) }}
        style={styles.progressTrack}
      >
        <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    backgroundColor: colors.canvas,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
    paddingHorizontal: 16,
    paddingTop: 6,
    paddingBottom: 10,
  },
  left: {
    flex: 1,
    minWidth: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  backButton: {
    width: 32,
    height: 32,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.light,
  },
  title: {
    flexShrink: 1,
    fontFamily: fonts.sans.extraBold,
    fontSize: 19,
    letterSpacing: -0.3,
    color: colors.textPrimary,
  },
  right: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    flexShrink: 0,
  },
  metricPill: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
    backgroundColor: `${colors.primaryTint}40`,
    borderColor: `${colors.primarySoft}80`,
    borderRadius: radius.pill,
    borderWidth: 1,
    paddingHorizontal: 8,
    paddingVertical: 5,
  },
  streakText: {
    color: colors.flame,
    fontFamily: fonts.sans.bold,
    fontSize: 12,
  },
  xpText: {
    color: colors.primary,
    fontFamily: fonts.sans.bold,
    fontSize: 12,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.surface,
    overflow: "hidden",
  },
  avatarImage: {
    width: "100%",
    height: "100%",
  },
  avatarText: {
    fontFamily: fonts.sans.bold,
    fontSize: 11,
    color: colors.textOnPrimary,
  },
  pressed: {
    opacity: 0.78,
  },
  progressTrack: {
    width: "100%",
    height: 3,
    backgroundColor: colors.light,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: colors.primary,
    borderTopRightRadius: 2,
    borderBottomRightRadius: 2,
  },
});
