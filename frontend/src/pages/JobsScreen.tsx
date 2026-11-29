import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { useAuth } from "../entities/session";
import type { RootStackParamList } from "../app/navigation/RootNavigator";
import {
  fetchJobRecommendations,
  JobContractType,
  JobRecommendation,
} from "../shared/api/jobsApi";
import { AppTopBar } from "../shared/ui/AppTopBar";
import { colors, fonts, radius, shadow } from "../shared/config/theme";
import {
  subscribeToJobRecommendationsInvalidation,
} from "../shared/api/jobRecommendationsCache";

const CONTRACT_FILTERS: Array<"Todas" | JobContractType> = [
  "Todas",
  "Júnior",
  "Estágio",
];

export function JobsScreen() {
  const { token } = useAuth();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [jobs, setJobs] = useState<JobRecommendation[]>([]);
  const [areaPrincipal, setAreaPrincipal] = useState("");
  const [hasDiagnosis, setHasDiagnosis] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<"Todas" | JobContractType>("Todas");
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadJobs = useCallback(async (): Promise<void> => {
    if (!token) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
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
    }
  }, [token]);

  useEffect(() => {
    void loadJobs();
  }, [loadJobs]);

  useEffect(() => {
    return subscribeToJobRecommendationsInvalidation(() => {
      void loadJobs();
    });
  }, [loadJobs]);

  const filteredJobs = useMemo(
    () =>
      [...(selectedFilter === "Todas"
        ? jobs
        : jobs.filter((job) => job.contractType === selectedFilter))]
        .sort((left, right) => getMatchPercentage(right) - getMatchPercentage(left)),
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
          <Text style={styles.errorText}>{errorMessage}</Text>
          <Pressable accessibilityRole="button" onPress={() => void loadJobs()} style={styles.retryButton}>
            <Text style={styles.retryButtonText}>Tentar Novamente</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (!hasDiagnosis) {
    return (
      <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
        <AppTopBar title="Vagas" />
        <View style={styles.centered}>
          <View style={styles.emptyCard}>
            <Text style={styles.bannerBadge}>RECOMENDAÇÃO PERSONALIZADA</Text>
            <Text style={styles.emptyTitle}>
              Faça o teste vocacional para ver vagas alinhadas ao seu perfil.
            </Text>
            <Text style={styles.emptyText}>
              Sua trilha define as áreas e oportunidades exibidas aqui.
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Fazer teste vocacional"
              onPress={() => navigation.navigate("Quiz")}
              style={styles.retryButton}
            >
              <Text style={styles.retryButtonText}>Fazer Teste Vocacional</Text>
            </Pressable>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
      <AppTopBar title="Vagas" />
      <FlatList
        data={filteredJobs}
        keyExtractor={(job) => job.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.header}>
            <View style={styles.filterRow} accessibilityRole="tablist">
              {CONTRACT_FILTERS.map((filter) => {
                const isSelected = selectedFilter === filter;
                return (
                  <Pressable
                    key={filter}
                    accessibilityRole="tab"
                    accessibilityState={{ selected: isSelected }}
                    onPress={() => setSelectedFilter(filter)}
                    style={[styles.filterChip, isSelected && styles.filterChipActive]}
                  >
                    <Text style={[styles.filterText, isSelected && styles.filterTextActive]}>
                      {filter}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <Text style={styles.subtitle}>
              Estágios, posições júnior e oportunidades de {areaPrincipal} na Região Metropolitana do Recife.
            </Text>
          </View>
        }
        renderItem={({ item }) => <JobCard job={item} />}
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Nenhuma vaga encontrada para este filtro.</Text>
            <Text style={styles.emptyText}>Tente selecionar “Todas” ou volte mais tarde.</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

function JobCard({ job }: { job: JobRecommendation }) {
  const [linkError, setLinkError] = useState<string | null>(null);
  const matchPercentage = getMatchPercentage(job);
  const isHighlyCompatible = matchPercentage >= 80;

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
    <View style={styles.jobCard}>
      <View style={styles.jobHeader}>
        <Text style={styles.contractBadge}>{job.contractType}</Text>
        <Text style={styles.areaBadge}>{job.category}</Text>
      </View>
      <View
        accessibilityLabel={`${matchPercentage}% de Compatibilidade${isHighlyCompatible ? ", alta relevância" : ""}`}
        style={[styles.matchBadge, isHighlyCompatible && styles.matchBadgeHighlighted]}
      >
        <Text style={[styles.matchBadgeText, isHighlyCompatible && styles.matchBadgeTextHighlighted]}>
          {matchPercentage}% de Compatibilidade
        </Text>
      </View>
      <Text style={styles.jobTitle}>{job.title}</Text>
      <Text style={styles.jobCompany}>{job.company}</Text>
      <Text style={styles.jobLocation}>{job.location}</Text>
      {job.salary ? <Text style={styles.salary}>{job.salary}</Text> : null}
      {linkError ? <Text style={styles.linkError}>{linkError}</Text> : null}
      <Pressable accessibilityRole="button" accessibilityLabel={`Ver detalhes de ${job.title}`} onPress={() => void openJob()} style={styles.applyButton}>
        <Text style={styles.applyButtonText}>Ver Detalhes da Vaga →</Text>
      </Pressable>
    </View>
  );
}

function getMatchPercentage(job: Pick<JobRecommendation, "matchPercentage">): number {
  if (!Number.isFinite(job.matchPercentage)) {
    return 0;
  }

  return Math.min(100, Math.max(0, Math.round(job.matchPercentage)));
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.canvas },
  listContent: { paddingHorizontal: 20, paddingTop: 14, paddingBottom: 40 },
  centered: { alignItems: "center", flex: 1, justifyContent: "center", padding: 24 },
  loadingText: { color: colors.textMuted, fontFamily: fonts.sans.regular, fontSize: 13, marginTop: 12 },
  errorText: { color: colors.danger, fontFamily: fonts.sans.medium, fontSize: 15, textAlign: "center" },
  retryButton: { backgroundColor: colors.primary, borderRadius: 12, marginTop: 20, paddingHorizontal: 20, paddingVertical: 13 },
  retryButtonText: { color: colors.textOnPrimary, fontFamily: fonts.sans.bold },
  emptyCard: { backgroundColor: colors.surface, borderColor: colors.light, borderRadius: radius.lg, borderWidth: 1, padding: 22, ...shadow.card },
  bannerBadge: { alignSelf: "center", color: colors.primary, fontFamily: fonts.mono.medium, fontSize: 11, letterSpacing: 0.6, marginBottom: 10, textAlign: "center" },
  emptyTitle: { color: colors.textPrimary, fontFamily: fonts.sans.bold, fontSize: 16, textAlign: "center" },
  emptyText: { color: colors.textMuted, fontFamily: fonts.sans.regular, fontSize: 13, lineHeight: 20, marginTop: 8, textAlign: "center" },
  header: { gap: 8, marginBottom: 16 },
  subtitle: { color: colors.textMuted, fontFamily: fonts.sans.regular, fontSize: 13, lineHeight: 19 },
  filterRow: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  filterChip: { backgroundColor: colors.surface, borderColor: colors.light, borderRadius: radius.pill, borderWidth: 1, paddingHorizontal: 16, paddingVertical: 8 },
  filterChipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  filterText: { color: colors.secondary, fontFamily: fonts.sans.bold, fontSize: 12 },
  filterTextActive: { color: colors.textOnPrimary, fontFamily: fonts.sans.bold },
  jobCard: { backgroundColor: colors.surface, borderColor: colors.light, borderRadius: radius.lg, borderWidth: 1, marginBottom: 16, padding: 20, ...shadow.card },
  jobHeader: { alignItems: "center", flexDirection: "row", justifyContent: "space-between", marginBottom: 12 },
  contractBadge: { backgroundColor: "#E0F2F1", borderRadius: 6, color: "#036564", fontSize: 11, fontWeight: "800", paddingHorizontal: 10, paddingVertical: 4, overflow: "hidden" },
  areaBadge: { color: "#64748B", fontSize: 11, maxWidth: "55%", textAlign: "right", fontWeight: "500" },
  matchBadge: { alignSelf: "flex-start", backgroundColor: "#F1F5F9", borderRadius: 999, marginBottom: 12, paddingHorizontal: 10, paddingVertical: 5 },
  matchBadgeHighlighted: { backgroundColor: "#FEF3C7" },
  matchBadgeText: { color: "#475569", fontSize: 12, fontWeight: "700" },
  matchBadgeTextHighlighted: { color: "#92400E" },
  jobTitle: { color: "#0F172A", fontSize: 18, fontWeight: "800", lineHeight: 24 },
  jobCompany: { color: "#334155", fontSize: 14, fontWeight: "600", marginTop: 8 },
  jobLocation: { color: "#64748B", fontSize: 13, marginTop: 6 },
  salary: { color: "#036564", fontSize: 14, fontWeight: "800", marginTop: 14 },
  linkError: { color: "#8B1E1E", fontSize: 12, lineHeight: 18, marginTop: 10 },
  applyButton: { alignItems: "center", backgroundColor: "#036564", borderRadius: 12, marginTop: 18, paddingVertical: 14, shadowColor: "#036564", shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4, elevation: 2 },
  applyButtonText: { color: "#FFFFFF", fontSize: 14, fontWeight: "800" },
});
