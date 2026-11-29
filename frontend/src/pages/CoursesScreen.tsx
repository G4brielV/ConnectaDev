import { useCallback, useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Linking,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useFocusEffect, useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import {
  bookmarkCourse,
  fetchBookmarkedCourses,
  fetchCourseRecommendations,
  rateCourse,
  unbookmarkCourse,
  updateCourseRating,
  CourseRecommendation,
} from "../shared/api/coursesApi";
import { useAuth } from "../entities/session";
import type { RootStackParamList } from "../app/navigation/RootNavigator";
import { Toast } from "../shared/ui/Toast";
import { CourseRatingModal } from "../features/courses/ui/CourseRatingModal";
import { CourseCard } from "../features/courses/ui/CourseCard";
import { userInitials } from "../features/courses/lib/courseCardView";
import {
  applyBookmarkChange,
  applyRatingChange,
  buildSavedCourseIds,
} from "../features/courses/lib/courseBookmarks";
import { useGamification } from "../entities/gamification";
import { XpProgressBar } from "../shared/ui/XpProgressBar/XpProgressBar";
import { colors, fonts, radius, shadow, chunky } from "../shared/config/theme";

type CourseFilterTab = "recommended" | "favorites";

function CoursesScreenContent() {
  const { token, user } = useAuth();
  const { refresh } = useGamification();
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList, "Courses">>();
  const [activeTab, setActiveTab] = useState<CourseFilterTab>("recommended");
  const [courses, setCourses] = useState<CourseRecommendation[]>([]);
  const [bookmarkedCourses, setBookmarkedCourses] = useState<CourseRecommendation[]>([]);
  const [areaPrincipal, setAreaPrincipal] = useState("");
  const [hasDiagnosis, setHasDiagnosis] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [savedCourseIds, setSavedCourseIds] = useState<Set<string>>(
    () => new Set(),
  );
  const [toastVisible, setToastVisible] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "error">("success");
  const [savingCourseId, setSavingCourseId] = useState<string | null>(null);
  const [ratingCourse, setRatingCourse] = useState<CourseRecommendation | null>(null);
  const [isRating, setIsRating] = useState(false);
  const hasLoadedRef = useRef(false);
  const loadErrorMessage =
    "Não foi possível carregar suas recomendações no momento";

  function showToast(message: string, type: "success" | "error"): void {
    setToastMessage(message);
    setToastType(type);
    setToastVisible(true);
  }

  const loadCourses = useCallback(
    async (mode: "initial" | "refresh" | "silent" = "initial"): Promise<void> => {
      if (!token) {
        setIsLoading(false);
        return;
      }

      if (mode === "initial") setIsLoading(true);
      if (mode === "refresh") setIsRefreshing(true);
      if (mode !== "silent") setErrorMessage(null);

      try {
        const [recommendationsResponse, bookmarksResponse] = await Promise.all([
          fetchCourseRecommendations(token),
          fetchBookmarkedCourses(token),
        ]);
        setHasDiagnosis(recommendationsResponse.hasDiagnosis);
        setAreaPrincipal(recommendationsResponse.areaPrincipal);
        setCourses(recommendationsResponse.courses);
        setBookmarkedCourses(bookmarksResponse.courses);
        setSavedCourseIds(
          buildSavedCourseIds(
            recommendationsResponse.courses,
            bookmarksResponse.courses,
          ),
        );
        hasLoadedRef.current = true;
      } catch {
        if (mode !== "silent") {
          setErrorMessage(loadErrorMessage);
        }
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [token],
  );

  useEffect(() => {
    hasLoadedRef.current = false;
  }, [token]);

  useFocusEffect(
    useCallback(() => {
      void refresh();
      void loadCourses(hasLoadedRef.current ? "silent" : "initial");
    }, [loadCourses, refresh]),
  );

  async function openCourse(externalUrl: string): Promise<void> {
    try {
      await Linking.openURL(externalUrl);
    } catch {
      setErrorMessage("Não foi possível abrir o conteúdo do curso.");
    }
  }

  async function toggleBookmark(course: CourseRecommendation): Promise<void> {
    if (!token || savingCourseId) return;

    const currentlySaved = savedCourseIds.has(course.id);
    setSavingCourseId(course.id);
    try {
      if (currentlySaved) {
        await unbookmarkCourse(token, course.id);
      } else {
        await bookmarkCourse(token, course.id);
      }

      const nextSaved = !currentlySaved;
      const updated = applyBookmarkChange(
        courses,
        bookmarkedCourses,
        course,
        nextSaved,
      );
      setCourses(updated.recommended);
      setBookmarkedCourses(updated.bookmarked);
      setSavedCourseIds(updated.savedIds);
      showToast(
        nextSaved
          ? "Curso salvo nos seus favoritos!"
          : "Curso removido dos seus favoritos.",
        "success",
      );
    } catch (error: unknown) {
      showToast(
        error instanceof Error
          ? error.message
          : currentlySaved
            ? "Não foi possível remover o curso dos seus favoritos."
            : "Não foi possível salvar o curso nos seus favoritos.",
        "error",
      );
    } finally {
      setSavingCourseId(null);
    }
  }

  async function submitRating(
    rating: number,
    comment: string,
    matchedProfile: boolean,
  ): Promise<void> {
    if (!token || !ratingCourse) return;

    setIsRating(true);
    try {
      const isEditing = Boolean(ratingCourse.userRating);
      const saveRating = isEditing ? updateCourseRating : rateCourse;
      const savedRating = await saveRating(token, ratingCourse.id, {
        rating,
        comment,
        matchedProfile,
      });
      setCourses((current) => applyRatingChange(current, ratingCourse.id, savedRating));
      setBookmarkedCourses((current) =>
        applyRatingChange(current, ratingCourse.id, savedRating),
      );
      setRatingCourse(null);
      showToast(
        isEditing
          ? "Sua avaliação foi atualizada com sucesso!"
          : "Obrigado pelo seu feedback! Ele ajuda a calibrar suas recomendações",
        "success",
      );
    } catch {
      showToast(
        "Não foi possível registrar sua avaliação agora. Verifique sua conexão e tente novamente",
        "error",
      );
    } finally {
      setIsRating(false);
    }
  }

  // Pela aba não há para onde voltar; pelo "Meus cursos" do Perfil, há.
  const canGoBack = navigation.canGoBack();
  const isFavoritesTab = activeTab === "favorites";
  const displayedCourses = isFavoritesTab ? bookmarkedCourses : courses;

  if (isLoading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (errorMessage) {
    return (
      <View style={styles.centered}>
        <Feather name="wifi-off" size={28} color={colors.textMuted} />
        <Text style={styles.errorText}>{errorMessage}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            void loadCourses("initial");
          }}
          style={({ pressed }) => [styles.primaryButton, pressed && styles.primaryButtonPressed]}
        >
          <Text style={styles.primaryButtonText}>Tentar Novamente</Text>
        </Pressable>
        {canGoBack ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.goBack()}
            style={styles.backLink}
            hitSlop={8}
          >
            <Text style={styles.backLinkText}>Voltar</Text>
          </Pressable>
        ) : null}
      </View>
    );
  }

  if (!hasDiagnosis && bookmarkedCourses.length === 0) {
    return (
      <View style={styles.centered}>
        <View style={styles.emptyStateCard}>
          <View style={styles.emptyStateIcon}>
            <Feather name="compass" size={26} color={colors.primary} />
          </View>
          <Text style={styles.emptyStateTitle}>
            Descubra seu perfil na tecnologia para receber indicações personalizadas
          </Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.navigate("Quiz")}
            style={({ pressed }) => [styles.primaryButton, pressed && styles.primaryButtonPressed]}
          >
            <Text style={styles.primaryButtonText}>Fazer Teste Vocacional</Text>
          </Pressable>
          {canGoBack ? (
            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.goBack()}
              style={styles.backLink}
              hitSlop={8}
            >
              <Text style={styles.backLinkText}>Voltar</Text>
            </Pressable>
          ) : null}
        </View>
      </View>
    );
  }

  const subtitleText = isFavoritesTab
    ? bookmarkedCourses.length > 0
      ? `${bookmarkedCourses.length} curso${bookmarkedCourses.length === 1 ? "" : "s"} salvo${bookmarkedCourses.length === 1 ? "" : "s"} nos seus favoritos`
      : "Salve cursos para acessar rapidamente quando quiser"
    : `${courses.length} curso${courses.length === 1 ? "" : "s"} selecionado${courses.length === 1 ? "" : "s"} para ${areaPrincipal || "suas preferências"}`;

  return (
    <View style={styles.container}>
      <FlatList
        data={displayedCourses}
        keyExtractor={(course) => course.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={isRefreshing}
            onRefresh={() => {
              void loadCourses("refresh");
            }}
            tintColor={colors.primary}
            colors={[colors.primary]}
          />
        }
        ListHeaderComponent={
          <View style={styles.listHeader}>
            <XpProgressBar />

            <View style={styles.navBar}>
              {canGoBack ? (
                <Pressable
                  accessibilityLabel="Voltar"
                  accessibilityRole="button"
                  onPress={() => navigation.goBack()}
                  style={styles.backButton}
                  hitSlop={6}
                >
                  <Feather name="chevron-left" size={20} color={colors.textPrimary} />
                </Pressable>
              ) : (
                <View style={styles.navSpacer} />
              )}
              <View style={styles.brand}>
                <View style={styles.brandDot} />
                <Text style={styles.brandText}>CONNECTADEV</Text>
              </View>
              <Pressable
                accessibilityLabel="Meu Perfil"
                accessibilityRole="button"
                onPress={() => navigation.navigate("Home", { tab: "profile" })}
                style={styles.avatar}
                hitSlop={6}
              >
                <Text style={styles.avatarText}>{userInitials(user?.name, user?.email)}</Text>
                <View style={styles.onlineDot} />
              </Pressable>
            </View>

            <View style={styles.titleSection}>
              <View style={styles.filterTabs} accessibilityRole="tablist">
                <Pressable
                  accessibilityRole="tab"
                  accessibilityState={{ selected: !isFavoritesTab }}
                  onPress={() => setActiveTab("recommended")}
                  style={[
                    styles.filterTab,
                    !isFavoritesTab ? styles.filterTabActive : styles.filterTabInactive,
                  ]}
                >
                  <Text
                    style={[
                      styles.filterTabText,
                      !isFavoritesTab ? styles.filterTabTextActive : styles.filterTabTextInactive,
                    ]}
                  >
                    Recomendados
                  </Text>
                </Pressable>

                <Pressable
                  accessibilityRole="tab"
                  accessibilityState={{ selected: isFavoritesTab }}
                  onPress={() => setActiveTab("favorites")}
                  style={[
                    styles.filterTab,
                    isFavoritesTab ? styles.filterTabActive : styles.filterTabInactive,
                  ]}
                >
                  <MaterialCommunityIcons
                    name={isFavoritesTab ? "bookmark" : "bookmark-outline"}
                    size={15}
                    color={isFavoritesTab ? colors.textOnPrimary : colors.secondary}
                  />
                  <Text
                    style={[
                      styles.filterTabText,
                      isFavoritesTab ? styles.filterTabTextActive : styles.filterTabTextInactive,
                    ]}
                  >
                    Favoritos
                  </Text>
                  {bookmarkedCourses.length > 0 ? (
                    <View
                      style={[
                        styles.filterCountBadge,
                        isFavoritesTab
                          ? styles.filterCountBadgeActive
                          : styles.filterCountBadgeInactive,
                      ]}
                    >
                      <Text
                        style={[
                          styles.filterCountText,
                          isFavoritesTab
                            ? styles.filterCountTextActive
                            : styles.filterCountTextInactive,
                        ]}
                      >
                        {bookmarkedCourses.length}
                      </Text>
                    </View>
                  ) : null}
                </Pressable>
              </View>
              <Text style={styles.subtitle}>{subtitleText}</Text>
            </View>
          </View>
        }
        renderItem={({ item, index }) => (
          <CourseCard
            course={item}
            featured={!isFavoritesTab && index === 0}
            areaLabel={areaPrincipal}
            badgeVariant={isFavoritesTab ? "saved" : "match"}
            saved={savedCourseIds.has(item.id)}
            saving={savingCourseId === item.id}
            ratingDisabled={isRating}
            onOpen={() => {
              void openCourse(item.external_url);
            }}
            onReview={() =>
              navigation.navigate("KnowledgeReview", {
                topicId: `course-topic-${item.id}`,
                topicTitle: `Revisão: ${item.title}`,
              })
            }
            onRate={() => {
              if (!isRating) setRatingCourse(item);
            }}
            onSave={() => {
              void toggleBookmark(item);
            }}
          />
        )}
        ListEmptyComponent={
          isFavoritesTab ? (
            <View style={styles.emptyStateCard}>
              <View style={styles.emptyStateIcon}>
                <MaterialCommunityIcons
                  name="bookmark-outline"
                  size={26}
                  color={colors.primary}
                />
              </View>
              <Text style={styles.emptyStateTitle}>Nenhum curso favoritado ainda</Text>
              <Text style={styles.emptyStateDescription}>
                Toque no ícone de marcador em qualquer curso para salvá-lo aqui e acessar
                quando quiser.
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => setActiveTab("recommended")}
                style={({ pressed }) => [
                  styles.primaryButton,
                  pressed && styles.primaryButtonPressed,
                ]}
              >
                <Text style={styles.primaryButtonText}>Explorar Recomendados</Text>
              </Pressable>
            </View>
          ) : !hasDiagnosis ? (
            <View style={styles.emptyStateCard}>
              <View style={styles.emptyStateIcon}>
                <Feather name="compass" size={26} color={colors.primary} />
              </View>
              <Text style={styles.emptyStateTitle}>
                Descubra seu perfil na tecnologia para receber indicações personalizadas
              </Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => navigation.navigate("Quiz")}
                style={({ pressed }) => [
                  styles.primaryButton,
                  pressed && styles.primaryButtonPressed,
                ]}
              >
                <Text style={styles.primaryButtonText}>Fazer Teste Vocacional</Text>
              </Pressable>
            </View>
          ) : (
            <Text style={styles.empty}>Nenhum curso recomendado disponível.</Text>
          )
        }
      />
      <Toast
        visible={toastVisible}
        message={toastMessage}
        type={toastType}
        onDismiss={() => setToastVisible(false)}
      />
      <CourseRatingModal
        visible={ratingCourse !== null}
        courseTitle={ratingCourse?.title || ""}
        initialRating={ratingCourse?.userRating?.rating}
        initialComment={ratingCourse?.userRating?.comment}
        initialMatchedProfile={ratingCourse?.userRating?.matchedProfile}
        isEditing={Boolean(ratingCourse?.userRating)}
        isSubmitting={isRating}
        onClose={() => {
          if (!isRating) setRatingCourse(null);
        }}
        onSubmit={(rating, comment, matchedProfile) => {
          void submitRating(rating, comment, matchedProfile);
        }}
      />
    </View>
  );
}

export function CoursesScreen() {
  return (
    <SafeAreaView style={styles.safeArea} edges={["top", "left", "right"]}>
      <CoursesScreenContent />
    </SafeAreaView>
  );
}

// Layout da tela "Cursos Recomendados - ConnectaDev" com abas de Recomendados e Favoritos.
const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: colors.canvas },
  container: { flex: 1, backgroundColor: colors.canvas },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
    padding: 24,
  },
  listContent: { paddingHorizontal: 20, paddingTop: 4, paddingBottom: 24 },
  listHeader: { gap: 12, marginBottom: 16 },
  navBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 4,
  },
  backButton: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 12,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.light,
  },
  navSpacer: { width: 36 },
  brand: { flexDirection: "row", alignItems: "center", gap: 6 },
  brandDot: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.primary },
  brandText: {
    fontFamily: fonts.sans.extraBold,
    fontSize: 14,
    letterSpacing: 2.4,
    color: colors.primary,
  },
  avatar: {
    width: 36,
    height: 36,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 18,
    backgroundColor: colors.primary,
    borderWidth: 2,
    borderColor: colors.surface,
  },
  avatarText: { fontFamily: fonts.sans.semiBold, fontSize: 12, color: colors.textOnPrimary },
  onlineDot: {
    position: "absolute",
    right: -1,
    bottom: -1,
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#10B981",
    borderWidth: 2,
    borderColor: colors.surface,
  },
  titleSection: { gap: 8 },
  filterTabs: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  filterTab: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    borderRadius: radius.pill,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  filterTabActive: {
    backgroundColor: colors.primary,
  },
  filterTabInactive: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.light,
  },
  filterTabText: {
    fontFamily: fonts.sans.bold,
    fontSize: 12,
  },
  filterTabTextActive: {
    color: colors.textOnPrimary,
  },
  filterTabTextInactive: {
    color: colors.secondary,
  },
  filterCountBadge: {
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 5,
    alignItems: "center",
    justifyContent: "center",
  },
  filterCountBadgeActive: {
    backgroundColor: "rgba(255, 255, 255, 0.22)",
  },
  filterCountBadgeInactive: {
    backgroundColor: colors.creamSoft,
  },
  filterCountText: {
    fontFamily: fonts.mono.medium,
    fontSize: 10,
  },
  filterCountTextActive: {
    color: colors.textOnPrimary,
  },
  filterCountTextInactive: {
    color: colors.secondary,
  },
  subtitle: { fontFamily: fonts.sans.regular, fontSize: 13, color: colors.textMuted },
  empty: {
    fontFamily: fonts.sans.regular,
    fontSize: 14,
    color: colors.textMuted,
    textAlign: "center",
    marginTop: 20,
  },
  errorText: {
    fontFamily: fonts.sans.medium,
    fontSize: 15,
    lineHeight: 21,
    color: colors.textPrimary,
    textAlign: "center",
  },
  emptyStateCard: {
    alignItems: "center",
    gap: 12,
    width: "100%",
    backgroundColor: colors.surface,
    borderColor: colors.light,
    borderRadius: radius.lg,
    borderWidth: 1,
    padding: 24,
    ...shadow.card,
  },
  emptyStateIcon: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.creamSoft,
  },
  emptyStateTitle: {
    fontFamily: fonts.sans.bold,
    fontSize: 17,
    lineHeight: 24,
    color: colors.secondary,
    textAlign: "center",
  },
  emptyStateDescription: {
    fontFamily: fonts.sans.regular,
    fontSize: 13,
    lineHeight: 20,
    color: colors.textMuted,
    textAlign: "center",
  },
  primaryButton: {
    marginTop: 8,
    backgroundColor: colors.primary,
    borderBottomWidth: chunky.ctaDepth,
    borderBottomColor: colors.primaryDeepest,
    borderRadius: 12,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  primaryButtonPressed: { borderBottomWidth: chunky.pressedDepth, transform: [{ translateY: 2 }] },
  primaryButtonText: { fontFamily: fonts.sans.bold, fontSize: 14, color: colors.textOnPrimary },
  backLink: { paddingVertical: 8 },
  backLinkText: { fontFamily: fonts.sans.semiBold, fontSize: 14, color: colors.textMuted },
});
