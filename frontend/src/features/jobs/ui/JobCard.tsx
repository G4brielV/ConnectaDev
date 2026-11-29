import React, { useState } from "react";
import { Linking, StyleSheet, Text, View } from "react-native";
import { Feather } from "@expo/vector-icons";
import type { JobRecommendation } from "@/shared/api/jobsApi";
import { Button } from "@/shared/ui/Button/Button";
import { colors, fonts, radius } from "@/shared/config/theme";
import {
  formatJobCategory,
  formatJobSnippet,
  formatJobUpdatedLabel,
  getMatchPercentage,
} from "../lib/jobCardView";

interface JobCardProps {
  job: JobRecommendation;
}

export function JobCard({ job }: JobCardProps) {
  const [linkError, setLinkError] = useState<string | null>(null);
  const matchPercentage = getMatchPercentage(job.matchPercentage);
  const isHighlyCompatible = matchPercentage >= 80;
  const categoryLabel = formatJobCategory(job.category);
  const snippet = formatJobSnippet(job.description);
  const updatedLabel = formatJobUpdatedLabel(job.updatedAt);

  async function openJob(): Promise<void> {
    setLinkError(null);

    try {
      const canOpen = await Linking.canOpenURL(job.link);
      if (!canOpen) {
        setLinkError("Não foi possível abrir o link desta vaga neste dispositivo.");
        return;
      }

      await Linking.openURL(job.link);
    } catch {
      setLinkError("Não foi possível abrir o link desta vaga neste dispositivo.");
    }
  }

  return (
    <View style={styles.card}>
      {/* Header do Card: Tipo de contrato e Compatibilidade */}
      <View style={styles.headerRow}>
        <View style={styles.typeBadge}>
          <Text style={styles.typeText}>{job.contractType.toUpperCase()}</Text>
        </View>

        <View
          accessibilityLabel={`${matchPercentage}% de compatibilidade${isHighlyCompatible ? ", alta relevância" : ""}`}
          style={[
            styles.matchBadge,
            isHighlyCompatible && styles.matchBadgeHighlighted,
          ]}
        >
          <Feather
            name="zap"
            size={12}
            color={isHighlyCompatible ? colors.accentInk : colors.primary}
          />
          <Text
            style={[
              styles.matchText,
              isHighlyCompatible && styles.matchTextHighlighted,
            ]}
          >
            {matchPercentage}% compatível
          </Text>
        </View>
      </View>

      {/* Título da Vaga */}
      <Text style={styles.title}>{job.title}</Text>

      {/* Empresa e Localização */}
      <View style={styles.metaGroup}>
        <View style={styles.metaRow}>
          <Feather
            name="briefcase"
            size={13}
            color={colors.textMuted}
            style={styles.iconOffset}
          />
          <Text style={styles.companyText} numberOfLines={1}>
            {job.company}
          </Text>
        </View>

        <View style={styles.metaRow}>
          <Feather
            name="map-pin"
            size={13}
            color={colors.textMuted}
            style={styles.iconOffset}
          />
          <Text style={styles.locationText} numberOfLines={1}>
            {job.location}
          </Text>
        </View>
      </View>

      {/* Badges de Categoria e Salário */}
      <View style={styles.badgesContainer}>
        <View style={styles.featureBadge}>
          <Feather name="layers" size={12} color={colors.secondary} />
          <Text style={styles.featureText}>{categoryLabel}</Text>
        </View>

        {job.salary ? (
          <View style={[styles.featureBadge, styles.salaryBadge]}>
            <Feather name="dollar-sign" size={12} color={colors.primary} />
            <Text style={[styles.featureText, styles.salaryText]}>
              {job.salary}
            </Text>
          </View>
        ) : null}
      </View>

      {/* Resumo e Data de Atualização */}
      {snippet ? (
        <View style={styles.infoRow}>
          <Feather
            name="file-text"
            size={13}
            color={colors.textMuted}
            style={styles.iconOffset}
          />
          <Text style={styles.infoText} numberOfLines={2}>
            {snippet}
          </Text>
        </View>
      ) : null}

      {updatedLabel ? (
        <View style={styles.infoRow}>
          <Feather name="clock" size={13} color={colors.textMuted} />
          <Text style={styles.infoText}>{updatedLabel}</Text>
        </View>
      ) : null}

      {linkError ? <Text style={styles.linkError}>{linkError}</Text> : null}

      {/* Botão de Ação */}
      <Button
        title="Ver Detalhes da Vaga"
        size="sm"
        rightIcon="arrow-up-right"
        accessibilityLabel={`Ver detalhes de ${job.title}`}
        onPress={() => void openJob()}
        style={styles.actionButton}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: colors.light,
    shadowColor: colors.dark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 6,
    elevation: 2,
  },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
    marginBottom: 8,
  },
  typeBadge: {
    backgroundColor: colors.creamSoft,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.sm,
  },
  typeText: {
    fontFamily: fonts.sans.bold,
    fontSize: 10,
    color: colors.secondary,
    letterSpacing: 0.5,
  },
  matchBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: `${colors.primaryTint}45`,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: radius.sm,
  },
  matchBadgeHighlighted: {
    backgroundColor: colors.accentSoft,
  },
  matchText: {
    fontFamily: fonts.sans.semiBold,
    fontSize: 11,
    color: colors.primary,
  },
  matchTextHighlighted: {
    fontFamily: fonts.sans.bold,
    color: colors.accentInk,
  },
  title: {
    fontFamily: fonts.sans.bold,
    fontSize: 17,
    color: colors.textPrimary,
    lineHeight: 22,
    marginBottom: 8,
  },
  metaGroup: {
    gap: 4,
    marginBottom: 10,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
  },
  iconOffset: {
    marginTop: 2,
  },
  companyText: {
    flex: 1,
    fontFamily: fonts.sans.semiBold,
    fontSize: 13,
    color: colors.secondary,
    lineHeight: 18,
  },
  locationText: {
    flex: 1,
    fontFamily: fonts.sans.regular,
    fontSize: 13,
    color: colors.textMuted,
    lineHeight: 18,
  },
  badgesContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 6,
    marginBottom: 10,
  },
  featureBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.creamSoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radius.sm,
  },
  featureText: {
    fontFamily: fonts.sans.medium,
    fontSize: 11,
    color: colors.textBody,
  },
  salaryBadge: {
    backgroundColor: colors.primaryTint,
  },
  salaryText: {
    color: colors.primary,
    fontFamily: fonts.sans.bold,
  },
  infoRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 6,
    marginBottom: 6,
  },
  infoText: {
    flex: 1,
    fontFamily: fonts.sans.regular,
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 17,
  },
  linkError: {
    fontFamily: fonts.sans.medium,
    fontSize: 12,
    color: colors.danger,
    lineHeight: 18,
    marginBottom: 6,
  },
  actionButton: {
    marginTop: 6,
  },
});
