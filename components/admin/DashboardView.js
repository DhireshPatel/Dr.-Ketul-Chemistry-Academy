"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  Inbox,
  BellRing,
  PhoneCall,
  Wallet,
  UserCheck,
  BookOpen,
  ArrowRight,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  PageHeader,
  Loading,
  ErrorBox,
  EmptyState,
  EnquiryBadge,
} from "@/components/admin/ui";
import { ENQUIRY_STATUS_LABEL } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import DualTime from "@/components/DualTime";

export default function DashboardView() {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [classes, setClasses] = useState([]);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    setError("");
    try {
      const supabase = createClient();
      const count = (table, apply) => {
        let q = supabase
          .from(table)
          .select("id", { count: "exact", head: true });
        if (apply) q = apply(q);
        return q;
      };
      const today = new Date().toISOString().slice(0, 10);

      const [
        total,
        fresh,
        contacted,
        pending,
        enrolled,
        courses,
        recentRes,
        classRes,
      ] = await Promise.all([
        count("enquiries"),
        count("enquiries", (q) => q.eq("status", "new")),
        count("enquiries", (q) => q.eq("status", "contacted")),
        count("enquiries", (q) => q.eq("status", "payment_pending")),
        count("students", (q) => q.eq("status", "active")),
        count("courses", (q) => q.eq("is_published", true)),
        supabase
          .from("enquiries")
          .select(
            "id, enquiry_code, full_name, course_name, country, status, is_read, created_at",
          )
          .order("created_at", { ascending: false })
          .limit(8),
        supabase
          .from("zoom_classes")
          .select("id, title, class_date, start_time, timezone, batches(name)")
          .gte("class_date", today)
          .order("class_date", { ascending: true })
          .order("start_time", { ascending: true })
          .limit(5),
      ]);

      const firstError = [
        total,
        fresh,
        contacted,
        pending,
        enrolled,
        courses,
        recentRes,
        classRes,
      ].find((r) => r.error);
      if (firstError) throw firstError.error;

      setStats({
        total: total.count || 0,
        fresh: fresh.count || 0,
        contacted: contacted.count || 0,
        pending: pending.count || 0,
        enrolled: enrolled.count || 0,
        courses: courses.count || 0,
      });
      setRecent(recentRes.data || []);
      setClasses(classRes.data || []);
    } catch (e) {
      setError(e.message || "Could not load dashboard data.");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const cards = stats
    ? [
        {
          label: "Total Enquiries",
          value: stats.total,
          Icon: Inbox,
          href: "/admin/enquiries",
          tone: "navy",
        },
        {
          label: "New Enquiries",
          value: stats.fresh,
          Icon: BellRing,
          href: "/admin/enquiries?status=new",
          tone: "blue",
        },
        {
          label: "Contacted",
          value: stats.contacted,
          Icon: PhoneCall,
          href: "/admin/enquiries?status=contacted",
          tone: "cyan",
        },
        {
          label: "Payment Pending",
          value: stats.pending,
          Icon: Wallet,
          href: "/admin/enquiries?status=payment_pending",
          tone: "amber",
        },
        {
          label: "Enrolled Students",
          value: stats.enrolled,
          Icon: UserCheck,
          href: "/admin/students",
          tone: "green",
        },
        {
          label: "Active Courses",
          value: stats.courses,
          Icon: BookOpen,
          href: "/admin/courses",
          tone: "purple",
        },
      ]
    : [];

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle="A quick look at enquiries, students and upcoming classes."
      />
      <ErrorBox message={error} onRetry={load} />
      {!stats && !error && <Loading variant="dashboard" />}

      {stats && (
        <>
          <div className="stat-grid">
            {cards.map(({ label, value, Icon, href, tone }) => (
              <Link
                key={label}
                href={href}
                className={`stat-card tone-${tone}`}
              >
                <span className="stat-icon">
                  <Icon size={22} />
                </span>
                <div>
                  <strong>{value}</strong>
                  <span>{label}</span>
                </div>
              </Link>
            ))}
          </div>

          <div className="dash-grid">
            <section className="panel">
              <div className="panel-head">
                <h3>Recent enquiry activity</h3>
                <Link href="/admin/enquiries" className="link-arrow">
                  View all <ArrowRight size={14} />
                </Link>
              </div>
              {recent.length === 0 ? (
                <EmptyState
                  title="No enquiries yet"
                  text="New enquiries from the website will appear here."
                />
              ) : (
                <ul className="activity-list">
                  {recent.map((e) => (
                    <li key={e.id}>
                      <Link href="/admin/enquiries" className="activity-row">
                        <div>
                          <strong>
                            {!e.is_read && (
                              <i
                                className="unread-dot"
                                title="Not opened yet"
                              />
                            )}{" "}
                            {e.full_name}
                          </strong>
                          <span>
                            {e.course_name || "General enquiry"} · {e.country}
                          </span>
                        </div>
                        <div className="activity-right">
                          <EnquiryBadge
                            status={e.status}
                            label={ENQUIRY_STATUS_LABEL[e.status]}
                          />
                          <small>{formatDate(e.created_at, true)}</small>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="panel">
              <div className="panel-head">
                <h3>Upcoming Zoom classes</h3>
                <Link href="/admin/classes" className="link-arrow">
                  Manage <ArrowRight size={14} />
                </Link>
              </div>
              {classes.length === 0 ? (
                <EmptyState
                  title="No upcoming classes"
                  text="Add a class in Zoom Classes."
                />
              ) : (
                <ul className="activity-list">
                  {classes.map((c) => (
                    <li key={c.id} className="class-row">
                      <strong>{c.title}</strong>
                      <span>{c.batches?.name || "All batches"}</span>
                      <DualTime
                        date={c.class_date}
                        start={c.start_time}
                        timeZone={c.timezone}
                        showDate
                      />
                    </li>
                  ))}
                </ul>
              )}
            </section>
          </div>
        </>
      )}
    </>
  );
}
