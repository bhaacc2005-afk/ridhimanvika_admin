"use client";

interface AttendanceBarPoint {
  label: string;
  present: number;
  absent: number;
  late: number;
}

interface JoiningTrendPoint {
  label: string;
  count: number;
}

interface OverviewChartsProps {
  attendanceSeries: AttendanceBarPoint[];
  joiningSeries: JoiningTrendPoint[];
}

export function OverviewCharts({
  attendanceSeries,
  joiningSeries,
}: OverviewChartsProps) {
  const maxAtt = Math.max(
    1,
    ...attendanceSeries.map((d) => d.present + d.absent + d.late)
  );
  const maxJoin = Math.max(1, ...joiningSeries.map((d) => d.count));

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      {/* 7-Day Attendance Breakdown */}
      <div className="lg:col-span-7 bg-white border border-[#E5E7EB] rounded p-6 shadow-xs">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#E5E7EB]">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#B99656]">
              Workforce Attendance
            </span>
            <h2
              className="text-base font-bold text-[#142B45] mt-0.5"
              style={{ fontFamily: "var(--font-heading)" }}
            >
              7-Day Attendance Distribution
            </h2>
          </div>
          <div className="flex items-center gap-4 text-[11px] font-medium text-[#6B7280]">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#142B45]" />
              Present
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#B99656]" />
              Late / Half
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-xs bg-[#E5E7EB]" />
              Absent
            </span>
          </div>
        </div>

        <div className="mt-6 grid grid-cols-7 gap-3 items-end h-48">
          {attendanceSeries.map((day) => {
            const total = day.present + day.late + day.absent;
            const presentH = Math.round((day.present / maxAtt) * 140);
            const lateH = Math.round((day.late / maxAtt) * 140);
            const absentH = Math.round((day.absent / maxAtt) * 140);

            return (
              <div key={day.label} className="flex flex-col items-center gap-2">
                <span className="text-[11px] font-semibold text-[#142B45]">
                  {total}
                </span>
                <div className="w-full max-w-10 flex flex-col-reverse rounded overflow-hidden bg-[#F5F6F7] border border-[#E5E7EB] h-36 justify-start">
                  {day.present > 0 && (
                    <div
                      style={{ height: `${Math.max(4, presentH)}px` }}
                      className="w-full bg-[#142B45] transition-all"
                      title={`Present: ${day.present}`}
                    />
                  )}
                  {day.late > 0 && (
                    <div
                      style={{ height: `${Math.max(4, lateH)}px` }}
                      className="w-full bg-[#B99656] transition-all"
                      title={`Late/Half: ${day.late}`}
                    />
                  )}
                  {day.absent > 0 && (
                    <div
                      style={{ height: `${Math.max(4, absentH)}px` }}
                      className="w-full bg-gray-300 transition-all"
                      title={`Absent: ${day.absent}`}
                    />
                  )}
                </div>
                <span className="text-[11px] font-medium text-[#6B7280]">
                  {day.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 6-Month Employee Joining Trends */}
      <div className="lg:col-span-5 bg-white border border-[#E5E7EB] rounded p-6 shadow-xs">
        <div className="pb-4 border-b border-[#E5E7EB]">
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#B99656]">
            Onboarding Velocity
          </span>
          <h2
            className="text-base font-bold text-[#142B45] mt-0.5"
            style={{ fontFamily: "var(--font-heading)" }}
          >
            Employee Joining Trends (6 Months)
          </h2>
        </div>

        <div className="mt-6 space-y-3.5">
          {joiningSeries.map((item) => {
            const widthPct = Math.round((item.count / maxJoin) * 100);
            return (
              <div key={item.label} className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-[#343A40]">
                    {item.label}
                  </span>
                  <span className="font-bold text-[#142B45]">
                    {item.count} {item.count === 1 ? "hire" : "hires"}
                  </span>
                </div>
                <div className="h-2.5 w-full rounded bg-[#F5F6F7] border border-[#E5E7EB] overflow-hidden">
                  <div
                    style={{ width: `${item.count > 0 ? Math.max(8, widthPct) : 0}%` }}
                    className="h-full bg-[#1C3A5C] border-r-2 border-[#B99656] transition-all duration-300"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
