import { useEffect, useState } from "react";
import {
  BriefcaseBusiness,
  CircleGauge,
  Users,
  UserRoundCheck,
  UserCheck,
  Clock3,
  TrendingUp,
  ClipboardCheck,
} from "lucide-react";

import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

import { getCandidates } from "../../api/candidates.api";
import { getAllEvaluations } from "../../api/evaluations.api";
import { getUsers } from "../../api/users.api";

import StatCard from "../../components/dashboard/StatCard";
import { getHttpErrorMessage } from "../../utils/httpError";

const ROLES = ["ADMIN", "RH", "ENCADRANT", "STAGIAIRE"];

const CANDIDATE_STATUSES = [
  {
    status: "PENDING",
    label: "En attente",
    chartColor: "#F59E0B",
  },
  {
    status: "INTERVIEW",
    label: "Entretien",
    chartColor: "#3B82F6",
  },
  {
    status: "HIRED",
    label: "Recrutés",
    chartColor: "#10B981",
  },
  {
    status: "REJECTED",
    label: "Refusés",
    chartColor: "#EF4444",
  },
];

const EVALUATION_STATUSES = [
  {
    status: "EN_COURS",
    label: "En cours",
    color: "bg-amber-500",
    background: "bg-amber-50",
    text: "text-amber-700",
  },
  {
    status: "TERMINEE",
    label: "Terminées",
    color: "bg-emerald-500",
    background: "bg-emerald-50",
    text: "text-emerald-700",
  },
  {
    status: "ANNULEE",
    label: "Annulées",
    color: "bg-red-500",
    background: "bg-red-50",
    text: "text-red-700",
  },
];

export default function DashboardPage() {
  const [users, setUsers] = useState([]);
  const [candidates, setCandidates] = useState([]);
  const [evaluations, setEvaluations] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError("");

      try {
        const [usersResult, candidatesResult, evaluationsResult] =
          await Promise.allSettled([
            getUsers(),
            getCandidates(),
            getAllEvaluations(),
          ]);

        if (!active) return;

        if (usersResult.status === "fulfilled") {
          setUsers(Array.isArray(usersResult.value) ? usersResult.value : []);
        }

        if (candidatesResult.status === "fulfilled") {
          setCandidates(
            Array.isArray(candidatesResult.value) ? candidatesResult.value : [],
          );
        }

        if (evaluationsResult.status === "fulfilled") {
          setEvaluations(
            Array.isArray(evaluationsResult.value)
              ? evaluationsResult.value
              : [],
          );
        }

        const failedRequest = [
          usersResult,
          candidatesResult,
          evaluationsResult,
        ].find((result) => result.status === "rejected");

        if (failedRequest) {
          setError(
            "Certaines données n'ont pas pu être chargées. Vérifiez les autorisations du backend.",
          );
        }
      } catch (requestError) {
        if (active) {
          setError(getHttpErrorMessage(requestError));
        }
      } finally {
        if (active) setLoading(false);
      }
    }

    load();

    return () => {
      active = false;
    };
  }, []);

  const ROLE_COLORS = {
    ADMIN: "#6366F1",
    RH: "#EC4899",
    ENCADRANT: "#0EA5E9",
    STAGIAIRE: "#10B981",
  };

  const roleCounts = ROLES.map((role) => ({
    role,
    count: users.filter((user) => user.role === role).length,
    chartColor: ROLE_COLORS[role],
  }));

  const candidateStatusCounts = CANDIDATE_STATUSES.map((item) => ({
    ...item,
    count: candidates.filter((candidate) => candidate.status === item.status)
      .length,
  }));

  const evaluationStatusCounts = EVALUATION_STATUSES.map((item) => ({
    ...item,
    count: Array.isArray(evaluations)
      ? evaluations.filter((evaluation) => evaluation.status === item.status)
          .length
      : 0,
  }));

  const totalCandidates = candidates.length;
  const totalEvaluations = Array.isArray(evaluations) ? evaluations.length : 0;

  const hiredCandidates =
    candidateStatusCounts.find((item) => item.status === "HIRED")?.count || 0;

  const pendingCandidates =
    candidateStatusCounts.find((item) => item.status === "PENDING")?.count || 0;

  const completedEvaluations =
    evaluationStatusCounts.find((item) => item.status === "TERMINEE")?.count ||
    0;

  if (loading) {
    return (
      <div className="grid min-h-[420px] place-items-center">
        <div className="flex items-center gap-3 text-sm font-medium text-slate-500">
          <span className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-200 border-t-indigo-600" />
          Chargement des données...
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-w-0 space-y-8">
      {error && (
        <div
          role="alert"
          className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800"
        >
          {error}
        </div>
      )}

      {/* Header */}

      {/* Statistiques générales */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Statistiques générales
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Les chiffres clés de votre plateforme.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            title="Utilisateurs"
            value={users.length}
            description="Comptes enregistrés"
            icon={Users}
            tone="indigo"
          />

          <StatCard
            title="Candidats"
            value={candidates.length}
            description="Profils enregistrés"
            icon={BriefcaseBusiness}
            tone="emerald"
          />

          <StatCard
            title="Encadrants"
            value={
              roleCounts.find((item) => item.role === "ENCADRANT")?.count || 0
            }
            description="Comptes encadrants"
            icon={UserRoundCheck}
            tone="sky"
          />

          <StatCard
            title="Évaluations"
            value={totalEvaluations}
            description="Total des évaluations"
            icon={ClipboardCheck}
            tone="amber"
          />
        </div>
      </section>

      {/* Analytics */}
      <section>
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {/* Candidats - Donut Chart */}
          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div>
              <h3 className="font-bold text-slate-900">
                Répartition des candidats
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Candidatures par statut.
              </p>
            </div>

            <div className="mt-5 grid grid-cols-1 items-center gap-4 sm:grid-cols-2">
              <div className="relative h-[230px] min-w-0">
                {totalCandidates > 0 ? (
                  <>
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={candidateStatusCounts}
                          dataKey="count"
                          nameKey="label"
                          innerRadius="65%"
                          outerRadius="88%"
                          paddingAngle={4}
                          stroke="none"
                        >
                          {candidateStatusCounts.map((item) => (
                            <Cell key={item.status} fill={item.chartColor} />
                          ))}
                        </Pie>

                        <Tooltip formatter={(value) => [value, "Candidats"]} />
                      </PieChart>
                    </ResponsiveContainer>

                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                      <span className="text-3xl font-bold text-slate-900">
                        {totalCandidates}
                      </span>
                      <span className="mt-1 text-xs text-slate-500">
                        Candidats
                      </span>
                    </div>
                  </>
                ) : (
                  <div className="grid h-full place-items-center text-sm text-slate-400">
                    Aucune candidature
                  </div>
                )}
              </div>

              <div className="space-y-4">
                {candidateStatusCounts.map((item) => {
                  const percentage = totalCandidates
                    ? Math.round((item.count / totalCandidates) * 100)
                    : 0;

                  return (
                    <div
                      key={item.status}
                      className="flex items-center justify-between gap-3"
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className="h-3 w-3 shrink-0 rounded-full"
                          style={{ backgroundColor: item.chartColor }}
                        />
                        <span className="truncate text-sm text-slate-600">
                          {item.label}
                        </span>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        <span className="text-sm font-bold text-slate-900">
                          {item.count}
                        </span>
                        <span className="w-10 text-right text-xs text-slate-400">
                          {percentage}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-4 border-t border-slate-100 pt-4">
              <p className="text-xs text-slate-500">
                Total des candidatures :{" "}
                <strong className="text-slate-900">{totalCandidates}</strong>
              </p>
            </div>
          </article>

          {/* Utilisateurs - Horizontal Bar Chart */}
          <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
            <div>
              <h3 className="font-bold text-slate-900">
                Répartition des utilisateurs
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Distribution des comptes selon leur rôle.
              </p>
            </div>

            <div className="mt-5 h-[250px] w-full">
              {users.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={roleCounts}
                    layout="vertical"
                    margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
                    barCategoryGap="28%"
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      horizontal={false}
                      stroke="#E2E8F0"
                    />

                    <XAxis
                      type="number"
                      allowDecimals={false}
                      axisLine={false}
                      tickLine={false}
                      tick={{ fill: "#94A3B8", fontSize: 11 }}
                    />

                    <YAxis
                      type="category"
                      dataKey="role"
                      axisLine={false}
                      tickLine={false}
                      width={90}
                      tick={{ fill: "#475569", fontSize: 12 }}
                    />

                    <Tooltip
                      cursor={{ fill: "#F1F5F9" }}
                      formatter={(value) => [value, "Utilisateurs"]}
                    />

                    <Bar
                      dataKey="count"
                      fill="#6366F1"
                      radius={[0, 8, 8, 0]}
                      barSize={22}
                    />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="grid h-full place-items-center text-sm text-slate-400">
                  Aucun utilisateur
                </div>
              )}
            </div>

            <div className="mt-4 border-t border-slate-100 pt-4">
              <p className="text-xs text-slate-500">
                Total des utilisateurs :{" "}
                <strong className="text-slate-900">{users.length}</strong>
              </p>
            </div>
          </article>
        </div>
      </section>

      {/* Evaluations */}
      <section>
      

        <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-4">
            <h2 className="text-lg font-bold text-slate-900">
              Suivi des évaluations
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              État actuel des évaluations des stagiaires.
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {evaluationStatusCounts.map((item) => {
              const percentage = totalEvaluations
                ? Math.round((item.count / totalEvaluations) * 100)
                : 0;

              return (
                <div
                  key={item.status}
                  className={`rounded-xl ${item.background} p-4`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`text-sm font-semibold ${item.text}`}>
                      {item.label}
                    </span>
                    <span
                      className={`h-2.5 w-2.5 rounded-full ${item.color}`}
                    />
                  </div>

                  <div className="mt-3 flex items-end justify-between">
                    <span className="text-3xl font-bold text-slate-900">
                      {item.count}
                    </span>
                    <span className="text-xs font-medium text-slate-500">
                      {percentage}%
                    </span>
                  </div>

                  <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/80">
                    <div
                      className={`h-full rounded-full ${item.color} transition-all duration-500`}
                      style={{ width: `${percentage}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-5 flex flex-col justify-between gap-2 border-t border-slate-100 pt-4 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-semibold text-slate-800">
                Total des évaluations
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {completedEvaluations} évaluation(s) terminée(s).
              </p>
            </div>

            <span className="text-2xl font-bold text-indigo-600">
              {totalEvaluations}
            </span>
          </div>
        </article>
      </section>
    </div>
  );
}
