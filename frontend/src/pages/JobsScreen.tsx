import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather } from "@expo/vector-icons";
import { useAuth } from "../entities/session";
import type { RootStackParamList } from "../app/navigation/RootNavigator";
import {
  fetchJobRecommendations,
  JobContractType,
  JobRecommendation,
} from "../shared/api/jobsApi";
import { AppTopBar } from "../shared/ui/AppTopBar";
import { Button } from "../shared/ui/Button/Button";
import { colors, fonts, radius, shadow } from "../shared/config/theme";
import { subscribeToJobRecommendationsInvalidation } from "../shared/api/jobRecommendationsCache";
import { JobCard } from "../features/jobs/ui/JobCard";
import { getMatchPercentage } from "../features/jobs/lib/jobCardView";

type JobFilterId = "Todas" | JobContractType;

const FILTER_OPTIONS: {
  id: JobFilterId;
  label: string;
  icon: keyof typeof Feather.glyphMap;
}[] = [
  { id: "Todas", label: "Todas", icon: "grid" },
  { id: "Júnior", label: "Júnior", icon: "code" },
  { id: "Estágio", label: "Estágio", icon: "book-open" },
];

export function JobsScreen() {
  const { token } = useAuth();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [jobs, setJobs] = useState<JobRecommendation[]>([]);
  const [areaPrincipal, setAreaPrincipal] = useState("");
  const [hasDiagnosis, setHasDiagnosis] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<JobFilterId>("Todas");
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadJobs = useCallback(
    async (mode: "initial" | "refresh" = "initial"): Promise<void> => {
      if (!token) {
        setIsLoading(false);
        return;
      }

      if (mode === "refresh") setIsRefreshing(true);
      else setIsLoading(true);
      setErrorMessage(null);

      try {
        const response = await fetchJobRecommendations(token);
        setJobs(response.jobs);
        setAreaPrincipal(response.areaPrincipal);
        setHasDiagnosis(response.hasDiagnosis);
      } catch (error: unknown) {
        setErrorMessage(
          error instanceof Error
            ? error.message
            : "Não foi possível carregar as vagas recomendadas.",
        );
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [token],
  );

  useEffect(() => {
    void loadJobs("initial");
  }, [loadJobs]);

  useEffect(() => {
    return subscribeToJobRecommendationsInvalidation(() => {
      void loadJobs("initial");
    });
  }, [loadJobs]);

  const filteredJobs = useMemo(
    () =>
      [
        ...(selectedFilter === "Todas"
          ? jobs
          : jobs.filter((job) => job.contractType === selectedFilter)),
      ].sort(
        (left, right) =>
          getMatchPercentage(right.matchPercentage) -
          getMatchPercentage(left.matchPercentage),
      ),
    [jobs, selectedFilter],
  );

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
        <AppTopBar title="Vagas" />
        <View style={styles.centered}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.loadingText}>Buscando vagas para sua trilha...</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (errorMessage) {
    return (
      <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
        <AppTopBar title="Vagas" />
        <View style={styles.centered}>
          <Feather name="alert-circle" size={40} color={colors.danger} />
          <Text style={styles.errorTitle}>Não foi possível carregar</Text>
          <Text style={styles.errorText}>{errorMessage}</Text>
          <Button
            title="Tentar Novamente"
            size="sm"
            fullWidth={false}
            onPress={() => void loadJobs("initial")}
            style={styles.retryButton}
          />
        </View>
      </SafeAreaView>
    );
  }

  if (!hasDiagnosis) {
    return (
      <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
        <AppTopBar title="Vagas" />
        <View style={styles.centered}>
          <View style={styles.diagnosisCard}>
            <View style={styles.diagnosisIcon}>
              <Feather name="compass" size={26} color={colors.primary} />
            </View>
            <Text style={styles.diagnosisTitle}>
              Faça o teste vocacional para ver vagas alinhadas ao seu perfil.
            </Text>
            <Text style={styles.diagnosisText}>
              Sua trilha define as áreas e oportunidades exibidas na Região Metropolitana do Recife.
            </Text>
            <Button
              title="Fazer Teste Vocacional"
              size="sm"
              fullWidth={false}
              accessibilityLabel="Fazer teste vocacional"
              onPress={() => navigation.navigate("Quiz")}
              style={styles.retryButton}
            />
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
      <AppTopBar title="Vagas" />

      {/* Barra de Filtros fixa no estilo de Pontos de Apoio */}
      <View style={styles.filtersWrapper}>
        <FlatList
          horizontal
          showsHorizontalScrollIndicator={false}
          data={FILTER_OPTIONS}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.filtersContainer}
          renderItem={({ item }) => {
            const isActive = selectedFilter === item.id;
            return (
              <Pressable
                style={[styles.filterChip, isActive && styles.filterChipActive]}
                onPress={() => setSelectedFilter(item.id)}
                accessibilityRole="tab"
                accessibilityState={{ selected: isActive }}
              >
                <Feather
                  name={item.icon}
                  size={14}
                  color={isActive ? colors.textOnPrimary : colors.textBody}
                />
                <Text
                  style={[
                    styles.filterChipText,
                    isActive && styles.filterChipTextActive,
                  ]}
                >
                  {item.label}
                </Text>
              </Pressable>
            );
          }}
        />
      </View>

      <FlatList
        data={filteredJobs}
        keyExtractor={(job) => job.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => void loadJobs("refresh")}
            colors={[colors.primary]}
            tintColor={colors.primary}
          />
        }
        ListHeaderComponent={
          <View style={styles.summaryRow}>
            <View style={styles.summaryArea}>
              <Feather name="compass" size={13} color={colors.primary} />
              <Text style={styles.summaryAreaText} numberOfLines={1}>
                {areaPrincipal || "Sua trilha"} • RMR
              </Text>
            </View>
            <Text style={styles.summaryCount}>
              {filteredJobs.length} {filteredJobs.length === 1 ? "vaga" : "vagas"}
            </Text>
          </View>
        }
        renderItem={({ item }) => <JobCard job={item} />}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <Feather name="briefcase" size={40} color={colors.textMuted} />
            <Text style={styles.emptyTitle}>Nenhuma vaga encontrada</Text>
            <Text style={styles.emptyText}>
              {selectedFilter === "Todas"
                ? "Ainda não há oportunidades disponíveis para sua trilha no momento. Volte em breve."
                : "Nenhuma vaga corresponde ao filtro selecionado. Tente selecionar outro filtro."}
            </Text>
            {selectedFilter !== "Todas" ? (
              <Button
                title="Ver todas as vagas"
                size="sm"
                fullWidth={false}
                onPress={() => setSelectedFilter("Todas")}
                style={styles.retryButton}
              />
            ) : null}
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  filtersWrapper: {
    backgroundColor: colors.surface,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.light,
  },
  filtersContainer: {
    paddingHorizontal: 16,
    gap: 8,
  },
  filterChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.pill,
    backgroundColor: colors.canvas,
    borderWidth: 1,
    borderColor: colors.light,
  },
  filterChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  filterChipText: {
    fontFamily: fonts.sans.medium,
    fontSize: 12,
    color: colors.textBody,
  },
  filterChipTextActive: {
    color: colors.textOnPrimary,
    fontFamily: fonts.sans.bold,
  },
  listContent: {
    padding: 16,
    paddingBottom: 32,
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
    marginBottom: 12,
    paddingHorizontal: 2,
  },
  summaryArea: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  summaryAreaText: {
    flex: 1,
    fontFamily: fonts.sans.semiBold,
    fontSize: 13,
    color: colors.secondary,
  },
  summaryCount: {
    fontFamily: fonts.mono.medium,
    fontSize: 11,
    color: colors.textMuted,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  loadingText: {
    fontFamily: fonts.sans.medium,
    fontSize: 14,
    color: colors.textMuted,
    marginTop: 12,
  },
  errorTitle: {
    fontFamily: fonts.sans.bold,
    fontSize: 16,
    color: colors.textPrimary,
    marginTop: 12,
  },
  errorText: {
    fontFamily: fonts.sans.regular,
    fontSize: 13,
    color: colors.textMuted,
    textAlign: "center",
    marginTop: 6,
    marginBottom: 16,
  },
  retryButton: {
    marginTop: 14,
  },
  diagnosisCard: {
    alignItems: "center",
    width: "100%",
    backgroundColor: colors.surface,
    borderColor: colors.light,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: 24,
    ...shadow.card,
  },
  diagnosisIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.creamSoft,
    marginBottom: 12,
  },
  diagnosisTitle: {
    fontFamily: fonts.sans.bold,
    fontSize: 17,
    lineHeight: 23,
    color: colors.textPrimary,
    textAlign: "center",
  },
  diagnosisText: {
    fontFamily: fonts.sans.regular,
    fontSize: 13,
    lineHeight: 20,
    color: colors.textMuted,
    textAlign: "center",
    marginTop: 8,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 48,
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontFamily: fonts.sans.bold,
    fontSize: 16,
    color: colors.textPrimary,
    marginTop: 12,
    textAlign: "center",
  },
  emptyText: {
    fontFamily: fonts.sans.regular,
    fontSize: 13,
    lineHeight: 19,
    color: colors.textMuted,
    textAlign: "center",
    marginTop: 6,
  },
});
