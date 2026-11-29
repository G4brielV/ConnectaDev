import React from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Feather } from '@expo/vector-icons';
import { colors, fonts, radius, shadow, chunky } from '@/shared/config/theme';
import type { RootStackParamList } from '@/app/navigation/RootNavigator';
import { StreakFeedback, StreakMilestoneModal, XpBreakdown } from '@/entities/gamification';
import {
  buildResultHeadline,
  optionLabel,
  reviewMistakes,
} from '@/pages/trail-phase/phaseExamState';

type NavigationProp = NativeStackNavigationProp<RootStackParamList, 'TrailPhaseResult'>;
type ResultRouteProp = RouteProp<RootStackParamList, 'TrailPhaseResult'>;

export function TrailPhaseResultPage() {
  const navigation = useNavigation<NavigationProp>();
  const route = useRoute<ResultRouteProp>();
  const { result, phaseTitle, phaseKind } = route.params;
  const isBonus = phaseKind === 'BONUS';

  const headline = buildResultHeadline(result.passed, result.stars);
  const mistakes = reviewMistakes(result.review);

  const backToTrail = () => navigation.navigate('Home', { tab: 'trail' });

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <View
          style={[
            styles.badge,
            !result.passed && styles.badgeFailed,
            result.perfect && styles.badgePerfect,
          ]}
        >
          <Feather
            name={result.perfect ? 'target' : result.passed ? 'award' : 'refresh-cw'}
            size={34}
            color={
              result.perfect
                ? colors.accentInk
                : result.passed
                  ? colors.textOnPrimary
                  : colors.textMuted
            }
          />
        </View>

        <Text style={styles.headline}>{headline}</Text>
        <Text style={styles.phaseTitle}>{phaseTitle}</Text>

        <View style={styles.stars}>
          {[1, 2, 3].map((position) => (
            <Feather
              key={position}
              name="star"
              size={30}
              color={position <= result.stars ? colors.accent : colors.light}
            />
          ))}
        </View>

        <View style={styles.scoreCard}>
          <View style={styles.scoreRow}>
            <Text style={styles.scoreLabel}>Acertos</Text>
            <Text style={styles.scoreValue}>
              {result.correctCount} de {result.totalQuestions}
            </Text>
          </View>
          <View style={styles.scoreRow}>
            <Text style={styles.scoreLabel}>Aproveitamento</Text>
            <Text style={styles.scoreValue}>
              {result.percentage}%{' '}
              <Text style={styles.scoreHint}>(corte {result.passingScore}%)</Text>
            </Text>
          </View>
          {result.xpBreakdown.length === 0 ? (
            <View style={styles.scoreRow}>
              <Text style={styles.scoreLabel}>XP</Text>
              <Text style={styles.scoreValue}>{result.alreadyRewarded ? 'já resgatado' : '0'}</Text>
            </View>
          ) : null}
          <Pressable
            onPress={() => navigation.navigate('Streak')}
            style={styles.scoreRow}
            accessibilityRole="button"
            accessibilityLabel={`Ofensiva de ${result.currentStreak} dias. Ver detalhes`}
          >
            <Text style={styles.scoreLabel}>Ofensiva</Text>
            <View style={styles.streakValue}>
              <Text style={styles.scoreValue}>{result.currentStreak} dias</Text>
              <Feather name="chevron-right" size={16} color={colors.textMuted} />
            </View>
          </Pressable>
        </View>

        <View style={styles.rewards}>
          <XpBreakdown items={result.xpBreakdown} />
          <StreakFeedback
            status={result.streakStatus}
            currentStreak={result.currentStreak}
            items={result.xpBreakdown}
          />
        </View>

        {result.leveledUp ? (
          <View style={styles.levelUp}>
            <Feather name="trending-up" size={16} color={colors.primary} />
            <Text style={styles.levelUpText}>
              Você chegou ao nível {result.currentLevel}!
            </Text>
          </View>
        ) : null}

        {(result.shieldsAwarded ?? 0) > 0 ? (
          <View style={styles.shieldReward}>
            <Feather name="shield" size={16} color={colors.secondary} />
            <Text style={styles.shieldRewardText}>
              +{result.shieldsAwarded}{' '}
              {result.shieldsAwarded === 1
                ? 'Escudo de ofensiva ganho por subir de nível!'
                : 'Escudos de ofensiva ganhos por subir de nível!'}
            </Text>
          </View>
        ) : null}

        <Text style={styles.message}>
          {isBonus
            ? result.passed
              ? 'Baú aberto! O XP extra já está na sua conta.'
              : `O baú abre com ${result.passingScore}%. Ele é opcional: siga na trilha e volte quando quiser.`
            : result.passed
              ? 'A próxima fase está liberada. Bora continuar?'
              : `Você precisa de ${result.passingScore}% para avançar. Revise o conteúdo e tente de novo — sem penalidade.`}
        </Text>

        {mistakes.length > 0 ? (
          <View style={styles.review}>
            <Text style={styles.reviewTitle}>
              Revise {mistakes.length === 1 ? 'o que errou' : `as ${mistakes.length} que errou`}
            </Text>
            <Text style={styles.reviewHint}>
              A próxima tentativa sorteia outras perguntas, então vale entender o porquê.
            </Text>
            {mistakes.map((item, index) => (
              <View key={item.questionId} style={styles.reviewCard}>
                <Text style={styles.reviewStatement}>
                  {index + 1}. {item.statement}
                </Text>
                <View style={styles.reviewAnswer}>
                  <Feather name="x-circle" size={15} color={colors.danger} />
                  <Text style={styles.reviewWrong}>
                    {optionLabel(item.options, item.selectedOptionId)}
                  </Text>
                </View>
                <View style={styles.reviewAnswer}>
                  <Feather name="check-circle" size={15} color={colors.success} />
                  <Text style={styles.reviewRight}>
                    {optionLabel(item.options, item.correctOptionId)}
                  </Text>
                </View>
                {item.explanation ? (
                  <Text style={styles.reviewExplanation}>{item.explanation}</Text>
                ) : null}
              </View>
            ))}
          </View>
        ) : null}
      </ScrollView>

      <View style={styles.footer}>
        <Pressable onPress={backToTrail} style={styles.cta} accessibilityRole="button">
          <Text style={styles.ctaText}>
            {isBonus
              ? 'Voltar para a trilha'
              : result.passed
                ? 'Ir para a próxima fase'
                : 'Voltar e revisar'}
          </Text>
          <Feather name="arrow-right" size={18} color={colors.textOnPrimary} />
        </Pressable>
      </View>
      <StreakMilestoneModal milestone={result.streakMilestone} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.canvas },
  scroll: { paddingHorizontal: 24, paddingTop: 32, paddingBottom: 110, alignItems: 'center' },
  badge: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  badgeFailed: { backgroundColor: colors.light },
  badgePerfect: { backgroundColor: colors.accentFixed },
  headline: {
    fontFamily: fonts.sans.extraBold,
    fontSize: 24,
    color: colors.textPrimary,
    marginTop: 16,
  },
  phaseTitle: {
    fontFamily: fonts.sans.regular,
    fontSize: 14,
    color: colors.textMuted,
    marginTop: 4,
    textAlign: 'center',
  },
  stars: { flexDirection: 'row', gap: 8, marginTop: 16 },
  scoreCard: {
    width: '100%',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.light,
    borderRadius: radius.lg,
    padding: 16,
    marginTop: 24,
    gap: 12,
    ...shadow.card,
  },
  scoreRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  scoreLabel: { fontFamily: fonts.sans.regular, fontSize: 13, color: colors.textMuted },
  scoreValue: { fontFamily: fonts.sans.bold, fontSize: 14, color: colors.textPrimary },
  streakValue: { flexDirection: 'row', alignItems: 'center', gap: 2 },
  rewards: { width: '100%', gap: 10, marginTop: 12 },
  scoreHint: { fontFamily: fonts.sans.regular, fontSize: 12, color: colors.textMuted },
  levelUp: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: colors.creamSoft,
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginTop: 16,
  },
  levelUpText: { fontFamily: fonts.sans.semiBold, fontSize: 13, color: colors.primary },
  shieldReward: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#E5F2F6',
    borderWidth: 1,
    borderColor: '#C5E1EA',
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginTop: 10,
  },
  shieldRewardText: {
    flexShrink: 1,
    fontFamily: fonts.sans.bold,
    fontSize: 13,
    color: colors.secondary,
  },
  message: {
    fontFamily: fonts.sans.regular,
    fontSize: 13,
    lineHeight: 20,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: 20,
    maxWidth: 300,
  },
  review: { width: '100%', marginTop: 28, gap: 10 },
  reviewTitle: { fontFamily: fonts.sans.bold, fontSize: 16, color: colors.textPrimary },
  reviewHint: {
    fontFamily: fonts.sans.regular,
    fontSize: 12,
    lineHeight: 17,
    color: colors.textMuted,
    marginTop: -4,
  },
  reviewCard: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.light,
    borderRadius: radius.lg,
    padding: 14,
    gap: 8,
  },
  reviewStatement: {
    fontFamily: fonts.sans.semiBold,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textPrimary,
  },
  reviewAnswer: { flexDirection: 'row', alignItems: 'flex-start', gap: 8 },
  reviewWrong: {
    flex: 1,
    fontFamily: fonts.sans.regular,
    fontSize: 13,
    lineHeight: 18,
    color: colors.danger,
    textDecorationLine: 'line-through',
  },
  reviewRight: {
    flex: 1,
    fontFamily: fonts.sans.medium,
    fontSize: 13,
    lineHeight: 18,
    color: colors.success,
  },
  reviewExplanation: {
    fontFamily: fonts.sans.regular,
    fontSize: 13,
    lineHeight: 19,
    color: colors.textBody,
    backgroundColor: colors.creamSoft,
    borderRadius: radius.md,
    padding: 10,
  },
  footer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    padding: 16,
    backgroundColor: colors.canvas,
    borderTopWidth: 1,
    borderTopColor: colors.light,
  },
  cta: {
    height: 52,
    borderRadius: radius.button,
    backgroundColor: colors.primary,
    borderBottomWidth: chunky.ctaDepth,
    borderBottomColor: colors.primaryDeepest,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  ctaText: { fontFamily: fonts.sans.extraBold, fontSize: 16, color: colors.textOnPrimary },
});
