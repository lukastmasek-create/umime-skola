"use client";

import type { FeatureId, FeatureState } from "@/lib/feature-studio/types";
import { StoryCampaigns, TimeMachine } from "./StoryAndHistory";
import { CareerExplorer, CooperativeRaids, VirtualMuseum, VisualDictionary } from "./CreativeExploration";
import { DigitalNotebook, LearningBookmarks } from "./PersonalLibrary";
import { AccessibleReadingMode, FocusMode } from "./StudyEnvironment";
import { AchievementCards, AnnualLearningRecap, KnowledgeTree, LearningReplay, StudyCalendar } from "./LearningInsights";
import { FormulaLibrary, GameCreator } from "./GameAndFormula";
import { LearningBoard, WorksheetBuilder } from "./WhiteboardAndWorksheets";
import { QuestionDiscussions, QuestionReportCenter } from "./CommunityTools";
import styles from "../FeatureStudio.module.css";

export type FeatureAnalytics = {
  loggedIn?: boolean;
  error?: string;
  profile?: { level?: number; xp?: number; points?: number; avatarId?: string; title?: string | null; achievementCount?: number };
  stats?: {
    totalQuestions?: number; totalCorrect?: number; recordedStudySeconds?: number; completedLessons?: number; completedCourses?: number;
    dailyQuizSessions?: number; assignmentAttempts?: number; escapeRuns?: number; liveAnswers?: number;
    subjectLessonCounts?: Record<string, number>;
    year?: { year?: number; events?: number; questions?: number; recordedSeconds?: number; completedLessons?: number; completedCourses?: number; assignmentAttempts?: number; escapeRuns?: number; quizSessions?: number; subjectLessonCounts?: Record<string, number> };
    monthActivity?: Record<string, number>;
  };
  events?: Array<Record<string, unknown>>;
  notice?: string;
};

type Props={
  feature:FeatureId;locale:string;state:FeatureState;update:(next:FeatureState|((current:FeatureState)=>FeatureState))=>void;
  saveNow:()=>Promise<boolean>;status:string;loggedIn:boolean|null;analytics:FeatureAnalytics|null;analyticsLoading:boolean;analyticsError:boolean;onAnalyticsRetry:()=>void;signInUrl:string;
};

export function FeatureSections(props:Props){
  const {feature,state,update,saveNow,status,locale,analytics,analyticsLoading,analyticsError,onAnalyticsRetry,signInUrl}=props;
  switch(feature){
    case "pribehy":return <StoryCampaigns state={state} update={update}/>;
    case "stroj-casu":return <TimeMachine/>;
    case "zapisnik":return <DigitalNotebook state={state} update={update} status={status} saveNow={saveNow}/>;
    case "raidy":return <CooperativeRaids signInUrl={signInUrl}/>;
    case "tvurce-her":return <GameCreator state={state} update={update} status={status}/>;
    case "soustredeni":return <FocusMode state={state} update={update} status={status}/>;
    case "zaznam-uceni":return <LearningReplay analytics={analytics as never} loading={analyticsLoading} error={analyticsError} onRetry={onAnalyticsRetry}/>;
    case "vzorce":return <FormulaLibrary state={state} update={update}/>;
    case "karty-uspechu":return <AchievementCards state={state} update={update} analytics={analytics as never} loading={analyticsLoading} error={analyticsError} onRetry={onAnalyticsRetry}/>;
    case "rok-v-kostce":return <AnnualLearningRecap state={state} update={update} analytics={analytics as never} loading={analyticsLoading} error={analyticsError} onRetry={onAnalyticsRetry}/>;
    case "zalozky":return <LearningBookmarks state={state} update={update} locale={locale}/>;
    case "kalendar-uceni":return <StudyCalendar state={state} update={update} analytics={analytics as never} loading={analyticsLoading} error={analyticsError} onRetry={onAnalyticsRetry}/>;
    case "cteci-rezim":return <AccessibleReadingMode state={state} update={update} locale={locale}/>;
    case "diskuze-otazek":return <QuestionDiscussions locale={locale}/>;
    case "hlaseni-otazek":return <QuestionReportCenter locale={locale}/>;
    case "tabule":return <LearningBoard state={state} update={update}/>;
    case "pracovni-listy":return <WorksheetBuilder locale={locale}/>;
    case "kariera":return <CareerExplorer/>;
    case "vizualni-slovnik":return <VisualDictionary/>;
    case "muzeum":return <VirtualMuseum state={state} update={update}/>;
    case "strom-znalosti":return <KnowledgeTree state={state} update={update} analytics={analytics as never} loading={analyticsLoading} error={analyticsError} onRetry={onAnalyticsRetry}/>;
    default:return <div className={styles.empty}>Tento pracovní nástroj není dostupný.</div>;
  }
}
