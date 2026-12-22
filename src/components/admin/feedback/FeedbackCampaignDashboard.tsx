import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Download,
  Eye,
  FileDown,
  Loader2,
  MessageSquareText,
  RefreshCw,
  Search,
  Send,
} from "lucide-react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { toast } from "sonner";

import { supabase } from "@/integrations/supabase/client";
import type { Json } from "@/integrations/supabase/types";
import type { SurveyQuestion } from "@/lib/feedback-surveys";

export type FeedbackCampaignSummary = {
  id: string;
  name: string;
  channels: string[];
  requested_count: number;
  sent_count: number;
  failed_count: number;
  skipped_count: number;
  status: string;
  created_at: string;
  audience_summary: Json;
};

type CampaignMetrics = {
  requested: number;
  queued: number;
  accepted: number;
  delivered: number;
  opened: number;
  submitted: number;
  failed: number;
  skipped: number;
};

type ReportRow = {
  id: string;
  customer_name: string;
  order_reference: string;
  contact: string;
  channels: string[];
  queue_status: string;
  attempt_count: number;
  last_error: string | null;
  sms_status: string | null;
  sms_status_description: string | null;
  sms_accepted_at: string | null;
  delivered_at: string | null;
  email_status: string | null;
  opened_at: string | null;
  last_opened_at: string | null;
  open_count: number;
  submitted_at: string | null;
  response_id: number | null;
  nps_score: number | null;
  overall_rating: number | null;
  response_source: string | null;
  answers: Record<string, unknown> | null;
  processed_at: string | null;
};

type CampaignReport = {
  campaign: FeedbackCampaignSummary & { completed_at?: string | null };
  metrics: CampaignMetrics;
  trend: Array<{ date: string; opened: number; submitted: number }>;
  rows: ReportRow[];
};

type Props = {
  campaigns: FeedbackCampaignSummary[];
  questions: SurveyQuestion[];
  onRefresh: () => Promise<void>;
};

const dateTime = (value?: string | null) =>
  value
    ? new Date(value).toLocaleString("en-IN", {
        dateStyle: "medium",
        timeStyle: "short",
      })
    : "—";

const safeFileName = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60) || "feedback-campaign";

const statusLabel = (row: ReportRow) => {
  if (row.submitted_at) return "Submitted";
  if (row.opened_at) return "Opened";
  if (row.sms_status === "delivered") return "Delivered";
  if (row.sms_status === "accepted" || row.email_status === "sent")
    return "Accepted";
  if (row.queue_status === "failed") return "Failed";
  if (["pending", "processing"].includes(row.queue_status)) return "Queued";
  return row.queue_status || "Unknown";
};

const statusTone = (status: string) => {
  if (status === "Submitted") return "bg-[#dff5e9] text-[#126344]";
  if (status === "Opened") return "bg-[#dff3f2] text-[#116b69]";
  if (status === "Delivered") return "bg-[#e8f0fb] text-[#285d93]";
  if (status === "Failed") return "bg-[#fde9e7] text-[#9b342d]";
  if (status === "Queued") return "bg-[#fff3d6] text-[#805d13]";
  return "bg-[#eef2f2] text-[#52686f]";
};

export function FeedbackCampaignDashboard({
  campaigns,
  questions,
  onRefresh,
}: Props) {
  const [campaignId, setCampaignId] = useState(campaigns[0]?.id || "");
  const [report, setReport] = useState<CampaignReport | null>(null);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [exporting, setExporting] = useState<"excel" | "pdf" | "">("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");

  useEffect(() => {
    if (!campaignId && campaigns[0]?.id) setCampaignId(campaigns[0].id);
    if (campaignId && !campaigns.some((campaign) => campaign.id === campaignId))
      setCampaignId(campaigns[0]?.id || "");
  }, [campaignId, campaigns]);

  const loadReport = useCallback(
    async (quiet = false) => {
      if (!campaignId) return;
      if (!quiet) setLoading(true);
      const { data, error } = await supabase.functions.invoke(
        "feedback-survey",
        { body: { action: "campaign_report", campaign_id: campaignId } },
      );
      if (!quiet) setLoading(false);
      if (error || !data?.success) {
        if (!quiet)
          toast.error(
            "Campaign report is unavailable until the queue upgrade is deployed.",
          );
        return;
      }
      setReport(data as CampaignReport);
    },
    [campaignId],
  );

  useEffect(() => {
    setReport(null);
    void loadReport();
  }, [loadReport]);

  useEffect(() => {
    if (!campaignId) return;
    const active = ["queued", "sending"].includes(report?.campaign.status || "");
    const timer = window.setInterval(() => {
      void loadReport(true);
      void onRefresh();
    }, active ? 10_000 : 30_000);
    return () => window.clearInterval(timer);
  }, [campaignId, loadReport, onRefresh, report?.campaign.status]);

  const filteredRows = useMemo(() => {
    const term = search.trim().toLowerCase();
    return (report?.rows || []).filter((row) => {
      const label = statusLabel(row).toLowerCase();
      if (status !== "all" && label !== status) return false;
      return (
        !term ||
        row.customer_name.toLowerCase().includes(term) ||
        row.order_reference.toLowerCase().includes(term) ||
        row.contact.toLowerCase().includes(term)
      );
    });
  }, [report?.rows, search, status]);

  const questionTitles = useMemo(
    () => new Map(questions.map((question) => [question.id, question.title])),
    [questions],
  );

  const answerText = (answers: Record<string, unknown> | null) =>
    answers
      ? Object.entries(answers)
          .map(([key, value]) => {
            const rendered = Array.isArray(value) ? value.join(", ") : String(value);
            return `${questionTitles.get(key) || key}: ${rendered}`;
          })
          .join(" | ")
      : "";

  const syncDelivery = async () => {
    if (!campaignId) return;
    setSyncing(true);
    const { data, error } = await supabase.functions.invoke(
      "feedback-survey",
      { body: { action: "sync_delivery_status", campaign_id: campaignId } },
    );
    setSyncing(false);
    if (error || !data?.success)
      return toast.error("Could not refresh Fast2SMS delivery status");
    toast.success(`Checked ${data.checked || 0} provider record(s)`);
    await loadReport(true);
  };

  const exportExcel = async () => {
    if (!report) return;
    setExporting("excel");
    try {
      const { default: XLSX } = await import("xlsx-js-style");
      const workbook = XLSX.utils.book_new();
      workbook.Props = {
        Title: `${report.campaign.name} feedback campaign report`,
        Subject: "ViaSetu SMS and feedback funnel",
        Author: "ViaSetu",
        CreatedDate: new Date(),
      };
      const summaryRows = [
        ["ViaSetu Feedback Campaign Report"],
        [report.campaign.name],
        ["Generated", new Date().toLocaleString("en-IN")],
        ["Campaign status", report.campaign.status],
        ["Channels", report.campaign.channels.join(" + ").toUpperCase()],
        [],
        ["Funnel stage", "Customers"],
        ["Selected", report.metrics.requested],
        ["Queued", report.metrics.queued],
        ["Accepted", report.metrics.accepted],
        ["Delivered", report.metrics.delivered],
        ["Link opened", report.metrics.opened],
        ["Form submitted", report.metrics.submitted],
        ["Failed", report.metrics.failed],
        ["Skipped", report.metrics.skipped],
      ];
      const summary = XLSX.utils.aoa_to_sheet(summaryRows);
      summary["!merges"] = [
        { s: { r: 0, c: 0 }, e: { r: 0, c: 3 } },
        { s: { r: 1, c: 0 }, e: { r: 1, c: 3 } },
      ];
      summary["!cols"] = [{ wch: 24 }, { wch: 22 }, { wch: 18 }, { wch: 18 }];
      if (summary.A1)
        summary.A1.s = {
          font: { bold: true, color: { rgb: "FFFFFF" }, sz: 18 },
          fill: { fgColor: { rgb: "102B3F" } },
          alignment: { vertical: "center" },
        };
      if (summary.A2)
        summary.A2.s = {
          font: { bold: true, color: { rgb: "168E8B" }, sz: 13 },
        };
      for (const cell of ["A7", "B7"]) {
        if (summary[cell])
          summary[cell].s = {
            font: { bold: true, color: { rgb: "FFFFFF" } },
            fill: { fgColor: { rgb: "168E8B" } },
          };
      }
      XLSX.utils.book_append_sheet(workbook, summary, "Campaign Summary");

      const recipientRows = filteredRows.map((row) => ({
        "Customer Name": row.customer_name,
        "Order Reference": row.order_reference,
        "Masked Contact": row.contact,
        Channels: row.channels.join(" + ").toUpperCase(),
        "Current Stage": statusLabel(row),
        "Queue Status": row.queue_status,
        "SMS Provider Status": row.sms_status || "—",
        "Provider Detail": row.sms_status_description || "—",
        "Email Status": row.email_status || "—",
        "Accepted At": dateTime(row.sms_accepted_at),
        "Delivered At": dateTime(row.delivered_at),
        "First Opened At": dateTime(row.opened_at),
        "Open Count": row.open_count,
        "Submitted At": dateTime(row.submitted_at),
        NPS: row.nps_score ?? "—",
        Rating: row.overall_rating ?? "—",
        Attempts: row.attempt_count,
        "Last Error": row.last_error || "",
      }));
      const recipients = XLSX.utils.json_to_sheet(recipientRows);
      recipients["!autofilter"] = {
        ref: `A1:R${Math.max(recipientRows.length + 1, 1)}`,
      };
      recipients["!cols"] = [
        { wch: 24 }, { wch: 18 }, { wch: 22 }, { wch: 13 }, { wch: 15 },
        { wch: 14 }, { wch: 18 }, { wch: 34 }, { wch: 14 }, { wch: 20 },
        { wch: 20 }, { wch: 20 }, { wch: 12 }, { wch: 20 }, { wch: 8 },
        { wch: 8 }, { wch: 10 }, { wch: 34 },
      ];
      for (let column = 0; column < 18; column += 1) {
        const address = XLSX.utils.encode_cell({ r: 0, c: column });
        if (recipients[address])
          recipients[address].s = {
            font: { bold: true, color: { rgb: "FFFFFF" } },
            fill: { fgColor: { rgb: "102B3F" } },
            alignment: { wrapText: true },
          };
      }
      XLSX.utils.book_append_sheet(workbook, recipients, "Recipients");

      const responseRows = filteredRows
        .filter((row) => row.submitted_at)
        .map((row) => ({
          "Customer Name": row.customer_name,
          "Order Reference": row.order_reference,
          "Submitted At": dateTime(row.submitted_at),
          Source: row.response_source || "—",
          NPS: row.nps_score ?? "—",
          Rating: row.overall_rating ?? "—",
          "Question-by-question Answers": answerText(row.answers),
        }));
      const responses = XLSX.utils.json_to_sheet(responseRows);
      responses["!autofilter"] = {
        ref: `A1:G${Math.max(responseRows.length + 1, 1)}`,
      };
      responses["!cols"] = [
        { wch: 24 }, { wch: 18 }, { wch: 20 }, { wch: 12 },
        { wch: 8 }, { wch: 8 }, { wch: 90 },
      ];
      for (let column = 0; column < 7; column += 1) {
        const address = XLSX.utils.encode_cell({ r: 0, c: column });
        if (responses[address])
          responses[address].s = {
            font: { bold: true, color: { rgb: "FFFFFF" } },
            fill: { fgColor: { rgb: "168E8B" } },
            alignment: { wrapText: true },
          };
      }
      XLSX.utils.book_append_sheet(workbook, responses, "Responses");
      XLSX.writeFile(
        workbook,
        `${safeFileName(report.campaign.name)}-report.xlsx`,
      );
    } finally {
      setExporting("");
    }
  };

  const exportPdf = async () => {
    if (!report) return;
    setExporting("pdf");
    try {
      const [{ jsPDF }, { autoTable }] = await Promise.all([
        import("jspdf"),
        import("jspdf-autotable"),
      ]);
      const doc = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
      doc.setFillColor(16, 43, 63);
      doc.rect(0, 0, 297, 30, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFont("helvetica", "bold");
      doc.setFontSize(18);
      doc.text("ViaSetu Feedback Campaign Report", 14, 13);
      doc.setFontSize(10);
      doc.setFont("helvetica", "normal");
      doc.text(report.campaign.name, 14, 21);
      doc.text(`Generated ${new Date().toLocaleString("en-IN")}`, 283, 21, {
        align: "right",
      });
      const funnel = [
        ["Selected", report.metrics.requested],
        ["Accepted", report.metrics.accepted],
        ["Delivered", report.metrics.delivered],
        ["Opened", report.metrics.opened],
        ["Submitted", report.metrics.submitted],
        ["Failed", report.metrics.failed],
      ];
      funnel.forEach(([label, value], index) => {
        const x = 14 + index * 45;
        doc.setFillColor(index % 2 ? 232 : 240, 248, 247);
        doc.roundedRect(x, 36, 40, 18, 2, 2, "F");
        doc.setTextColor(82, 104, 111);
        doc.setFontSize(8);
        doc.text(String(label).toUpperCase(), x + 3, 42);
        doc.setTextColor(16, 43, 63);
        doc.setFontSize(14);
        doc.setFont("helvetica", "bold");
        doc.text(String(value), x + 3, 50);
      });
      autoTable(doc, {
        startY: 61,
        head: [[
          "Customer", "Order", "Contact", "Stage", "SMS", "Opened", "Submitted", "Score",
        ]],
        body: filteredRows.map((row) => [
          row.customer_name,
          row.order_reference,
          row.contact,
          statusLabel(row),
          row.sms_status || "—",
          dateTime(row.opened_at),
          dateTime(row.submitted_at),
          row.overall_rating != null
            ? `${row.overall_rating}/5${row.nps_score != null ? ` · NPS ${row.nps_score}` : ""}`
            : row.nps_score != null
              ? `NPS ${row.nps_score}`
              : "—",
        ]),
        theme: "grid",
        headStyles: { fillColor: [22, 142, 139], textColor: 255, fontStyle: "bold" },
        alternateRowStyles: { fillColor: [245, 249, 249] },
        styles: { font: "helvetica", fontSize: 7.5, cellPadding: 2.3, overflow: "linebreak" },
        columnStyles: {
          0: { cellWidth: 36 }, 1: { cellWidth: 23 }, 2: { cellWidth: 32 },
          3: { cellWidth: 22 }, 4: { cellWidth: 24 }, 5: { cellWidth: 37 },
          6: { cellWidth: 37 }, 7: { cellWidth: 31 },
        },
        margin: { left: 14, right: 14, bottom: 14 },
        didDrawPage: ({ pageNumber }) => {
          doc.setTextColor(113, 130, 135);
          doc.setFontSize(8);
          doc.text(`Page ${pageNumber}`, 283, 202, { align: "right" });
          doc.text("Masked contact report · ViaSetu", 14, 202);
        },
      });
      doc.save(`${safeFileName(report.campaign.name)}-report.pdf`);
    } finally {
      setExporting("");
    }
  };

  if (!campaigns.length) {
    return (
      <section className="border border-[#d8e4e4] bg-white p-8 text-center">
        <MessageSquareText className="mx-auto h-8 w-8 text-[#168e8b]" />
        <h3 className="mt-3 font-bold text-[#102b3f]">Campaign operations</h3>
        <p className="mt-1 text-sm text-[#718287]">
          Your first queued campaign will appear here with live delivery and response reporting.
        </p>
      </section>
    );
  }

  const funnel = report
    ? [
        { label: "Selected", value: report.metrics.requested, icon: Send },
        { label: "Queued", value: report.metrics.queued, icon: Loader2 },
        { label: "Accepted", value: report.metrics.accepted, icon: CheckCircle2 },
        { label: "Delivered", value: report.metrics.delivered, icon: MessageSquareText },
        { label: "Link opened", value: report.metrics.opened, icon: Eye },
        { label: "Submitted", value: report.metrics.submitted, icon: FileDown },
      ]
    : [];

  return (
    <section className="overflow-hidden border border-[#cbdadb] bg-white">
      <div className="border-b border-[#d8e4e4] bg-[#102b3f] px-5 py-5 text-white sm:px-6">
        <div className="flex flex-col justify-between gap-4 lg:flex-row lg:items-end">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#83d3cf]">
              Campaign control room
            </p>
            <h3 className="mt-1 text-xl font-bold">Delivery & feedback intelligence</h3>
            <p className="mt-1 max-w-2xl text-sm text-[#c5d6dc]">
              Provider acceptance, true SMS delivery, link engagement and submitted feedback—kept separate.
            </p>
          </div>
          <label className="text-xs font-bold text-[#c5d6dc]">
            Campaign
            <select
              value={campaignId}
              onChange={(event) => setCampaignId(event.target.value)}
              className="mt-1 block min-h-11 min-w-[280px] border border-[#557180] bg-white px-3 text-sm font-semibold text-[#102b3f]"
            >
              {campaigns.map((campaign) => (
                <option key={campaign.id} value={campaign.id}>
                  {campaign.name} · {campaign.status}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {loading && !report ? (
        <div className="grid min-h-64 place-items-center text-sm text-[#65797e]">
          <span className="inline-flex items-center gap-2">
            <Loader2 className="h-4 w-4 animate-spin" /> Loading campaign report…
          </span>
        </div>
      ) : report ? (
        <div>
          <div className="grid border-b border-[#dfe8e8] sm:grid-cols-3 xl:grid-cols-6">
            {funnel.map(({ label, value, icon: Icon }, index) => (
              <div
                key={label}
                className="relative border-b border-r border-[#dfe8e8] p-4 last:border-r-0 sm:border-b-0"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wide text-[#65797e]">
                    {label}
                  </span>
                  <Icon className="h-4 w-4 text-[#168e8b]" />
                </div>
                <p className="mt-2 text-3xl font-bold text-[#102b3f]">{value}</p>
                {index > 0 && (
                  <p className="mt-1 text-xs text-[#718287]">
                    {report.metrics.requested
                      ? `${Math.round((value / report.metrics.requested) * 100)}% of selected`
                      : "0% of selected"}
                  </p>
                )}
              </div>
            ))}
          </div>

          <div className="grid border-b border-[#dfe8e8] xl:grid-cols-[minmax(0,1fr)_330px]">
            <div className="min-h-[300px] p-5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <h4 className="font-bold text-[#102b3f]">Engagement trend</h4>
                  <p className="mt-1 text-xs text-[#718287]">Unique recipients by activity date</p>
                </div>
                <span className={`px-2.5 py-1 text-xs font-bold capitalize ${statusTone(report.campaign.status === "failed" ? "Failed" : report.campaign.status === "sending" ? "Queued" : "Submitted")}`}>
                  {report.campaign.status}
                </span>
              </div>
              <div className="mt-5 h-[220px]">
                {report.trend.length ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={report.trend} margin={{ left: -20, right: 12 }}>
                      <CartesianGrid stroke="#dfe8e8" strokeDasharray="3 3" />
                      <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#65797e" }} />
                      <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: "#65797e" }} />
                      <Tooltip />
                      <Legend />
                      <Line type="monotone" dataKey="opened" stroke="#168e8b" strokeWidth={2.5} dot={{ r: 3 }} />
                      <Line type="monotone" dataKey="submitted" stroke="#102b3f" strokeWidth={2.5} dot={{ r: 3 }} />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="grid h-full place-items-center border border-dashed border-[#cbdadb] bg-[#f8fbfb] text-center text-sm text-[#718287]">
                    Opens and submissions will plot here as customers engage.
                  </div>
                )}
              </div>
            </div>
            <aside className="border-t border-[#dfe8e8] bg-[#f5f9f9] p-5 sm:p-6 xl:border-l xl:border-t-0">
              <h4 className="font-bold text-[#102b3f]">Report actions</h4>
              <p className="mt-1 text-xs leading-5 text-[#65797e]">
                Exports respect the active search and status filter. Contacts remain masked.
              </p>
              <div className="mt-4 grid gap-2">
                <button
                  onClick={() => void syncDelivery()}
                  disabled={syncing}
                  className="inline-flex min-h-11 items-center justify-center gap-2 border border-[#168e8b] bg-white px-3 text-sm font-bold text-[#117b78] disabled:opacity-50"
                >
                  <RefreshCw className={`h-4 w-4 ${syncing ? "animate-spin" : ""}`} />
                  Refresh delivery status
                </button>
                <button
                  onClick={() => void exportExcel()}
                  disabled={Boolean(exporting)}
                  className="inline-flex min-h-11 items-center justify-center gap-2 bg-[#168e8b] px-3 text-sm font-bold text-white disabled:opacity-50"
                >
                  <Download className="h-4 w-4" />
                  {exporting === "excel" ? "Building Excel…" : "Download Excel"}
                </button>
                <button
                  onClick={() => void exportPdf()}
                  disabled={Boolean(exporting)}
                  className="inline-flex min-h-11 items-center justify-center gap-2 bg-[#102b3f] px-3 text-sm font-bold text-white disabled:opacity-50"
                >
                  <FileDown className="h-4 w-4" />
                  {exporting === "pdf" ? "Building PDF…" : "Download PDF"}
                </button>
              </div>
              <div className="mt-4 border border-[#ead9ad] bg-[#fff8e8] p-3 text-xs leading-5 text-[#6f571f]">
                <AlertTriangle className="mr-1 inline h-4 w-4" />
                “Accepted” means Fast2SMS received the request. “Delivered” is the operator delivery report.
              </div>
            </aside>
          </div>

          <div className="p-5 sm:p-6">
            <div className="flex flex-col justify-between gap-3 lg:flex-row lg:items-center">
              <div>
                <h4 className="font-bold text-[#102b3f]">Recipient activity</h4>
                <p className="mt-1 text-xs text-[#718287]">
                  {filteredRows.length} of {report.rows.length} recipient records
                </p>
              </div>
              <div className="flex flex-col gap-2 sm:flex-row">
                <label className="relative">
                  <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#718287]" />
                  <input
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                    placeholder="Name, order or masked contact"
                    className="min-h-10 w-full border border-[#cbdadb] pl-9 pr-3 text-sm sm:w-64"
                  />
                </label>
                <select
                  value={status}
                  onChange={(event) => setStatus(event.target.value)}
                  className="min-h-10 border border-[#cbdadb] bg-white px-3 text-sm font-semibold"
                >
                  <option value="all">All stages</option>
                  <option value="queued">Queued</option>
                  <option value="accepted">Accepted</option>
                  <option value="delivered">Delivered</option>
                  <option value="opened">Opened</option>
                  <option value="submitted">Submitted</option>
                  <option value="failed">Failed</option>
                </select>
              </div>
            </div>
            <div className="mt-4 overflow-x-auto border border-[#d8e4e4]">
              <table className="w-full min-w-[980px] text-left text-sm">
                <thead className="bg-[#edf4f4] text-xs uppercase tracking-wide text-[#52686f]">
                  <tr>
                    <th className="px-4 py-3">Customer / order</th>
                    <th className="px-4 py-3">Contact</th>
                    <th className="px-4 py-3">Current stage</th>
                    <th className="px-4 py-3">Provider</th>
                    <th className="px-4 py-3">Opened</th>
                    <th className="px-4 py-3">Submitted</th>
                    <th className="px-4 py-3">Feedback</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e1eaea]">
                  {filteredRows.map((row) => {
                    const label = statusLabel(row);
                    return (
                      <tr key={row.id} className="align-top hover:bg-[#f9fbfb]">
                        <td className="px-4 py-3">
                          <p className="font-bold text-[#102b3f]">{row.customer_name}</p>
                          <p className="mt-1 text-xs text-[#718287]">#{row.order_reference}</p>
                        </td>
                        <td className="px-4 py-3 text-[#52686f]">
                          <p>{row.contact}</p>
                          <p className="mt-1 text-xs uppercase">{row.channels.join(" + ")}</p>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex px-2.5 py-1 text-xs font-bold ${statusTone(label)}`}>
                            {label}
                          </span>
                          {row.last_error && (
                            <p className="mt-2 max-w-[220px] text-xs text-[#9b342d]">{row.last_error}</p>
                          )}
                        </td>
                        <td className="px-4 py-3 capitalize text-[#52686f]">
                          {row.sms_status || row.email_status || "—"}
                          {row.sms_status_description && (
                            <p className="mt-1 max-w-[210px] text-xs text-[#718287]">{row.sms_status_description}</p>
                          )}
                        </td>
                        <td className="px-4 py-3 text-[#52686f]">
                          {dateTime(row.opened_at)}
                          {row.open_count > 0 && (
                            <p className="mt-1 text-xs">{row.open_count} open{row.open_count === 1 ? "" : "s"}</p>
                          )}
                        </td>
                        <td className="px-4 py-3 text-[#52686f]">{dateTime(row.submitted_at)}</td>
                        <td className="px-4 py-3">
                          <p className="font-semibold text-[#102b3f]">
                            {row.overall_rating != null ? `${row.overall_rating}/5` : "—"}
                            {row.nps_score != null ? ` · NPS ${row.nps_score}` : ""}
                          </p>
                          {row.answers && (
                            <details className="mt-2 max-w-[260px] text-xs text-[#52686f]">
                              <summary className="cursor-pointer font-bold text-[#117b78]">View answers</summary>
                              <p className="mt-2 whitespace-normal leading-5">{answerText(row.answers)}</p>
                            </details>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                  {!filteredRows.length && (
                    <tr>
                      <td colSpan={7} className="px-4 py-10 text-center text-[#718287]">
                        No recipient matches this filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}
