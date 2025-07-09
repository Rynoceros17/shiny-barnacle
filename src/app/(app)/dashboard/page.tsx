"use client"

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from '@/components/ui/chart';
import { Pie, PieChart as RechartsPieChart, Bar, BarChart as RechartsBarChart, XAxis, YAxis, Cell } from 'recharts';
import { Smile, Meh, Frown, BookOpen, CalendarDays } from "lucide-react";
import type { JournalEntry, Mood } from "@/lib/types";

// This would normally be in its own file (e.g., src/lib/storage.ts)
const getEntries = (): JournalEntry[] => {
  if (typeof window === "undefined") return [];
  const entries = localStorage.getItem("journalEntries");
  return entries ? JSON.parse(entries) : [];
};

const moodConfig = {
    happy: { label: 'Happy', color: 'hsl(var(--chart-2))', icon: Smile },
    neutral: { label: 'Neutral', color: 'hsl(var(--chart-3))', icon: Meh },
    sad: { label: 'Sad', color: 'hsl(var(--chart-1))', icon: Frown },
} as const;

const barChartConfig = {
    entries: { label: 'Entries', color: 'hsl(var(--chart-1))' },
}

export default function DashboardPage() {
  const [entries, setEntries] = useState<JournalEntry[]>([]);
  
  useEffect(() => {
    setEntries(getEntries());
  }, []);

  const totalEntries = entries.length;

  const moodDistribution = entries.reduce((acc, entry) => {
    acc[entry.mood] = (acc[entry.mood] || 0) + 1;
    return acc;
  }, {} as Record<Mood, number>);

  const pieChartData = Object.entries(moodDistribution).map(([name, value]) => ({
      name: name as Mood,
      value,
      fill: moodConfig[name as Mood].color,
  }));
  
  const entriesByMonth = entries.reduce((acc, entry) => {
    const month = new Date(entry.date).toLocaleString('default', { month: 'short' });
    acc[month] = (acc[month] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const barChartData = Object.entries(entriesByMonth).map(([name, count]) => ({
    month: name,
    entries: count,
  })).reverse();


  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold font-headline">Dashboard</h1>
        <p className="text-muted-foreground">Your personal journaling summary.</p>
      </header>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Entries</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">{totalEntries}</div>
            <p className="text-xs text-muted-foreground">Your story so far</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Most Frequent Mood</CardTitle>
            <Smile className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
             <div className="text-4xl font-bold capitalize">
                {pieChartData.length > 0 ? pieChartData.reduce((a, b) => a.value > b.value ? a : b).name : 'N/A'}
             </div>
             <p className="text-xs text-muted-foreground">Your dominant emotion</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Last Entry Date</CardTitle>
            <CalendarDays className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-4xl font-bold">
              {entries.length > 0 ? new Date(entries[0].date).toLocaleDateString() : 'N/A'}
            </div>
            <p className="text-xs text-muted-foreground">Keep the habit going!</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Mood Distribution</CardTitle>
            <CardDescription>A look at your feelings over time.</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-center">
            {pieChartData.length > 0 ? (
                <ChartContainer config={moodConfig} className="h-[300px] w-full max-w-sm">
                    <RechartsPieChart>
                        <ChartTooltip content={<ChartTooltipContent nameKey="name" />} />
                        <Pie data={pieChartData} dataKey="value" nameKey="name" innerRadius={60} strokeWidth={5}>
                            {pieChartData.map((entry) => (
                              <Cell key={entry.name} fill={entry.fill} />
                            ))}
                        </Pie>
                        <RechartsLegend content={<ChartLegendContent nameKey="name" formatter={(value) => moodConfig[value as Mood]?.label} />} />
                    </RechartsPieChart>
                </ChartContainer>
            ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                    <p>No mood data yet. Write an entry!</p>
                </div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Monthly Entries</CardTitle>
            <CardDescription>How many entries you've written each month.</CardDescription>
          </CardHeader>
          <CardContent>
             {barChartData.length > 0 ? (
                <ChartContainer config={barChartConfig} className="h-[300px] w-full">
                    <RechartsBarChart data={barChartData} margin={{ left: -20, right: 10 }}>
                        <XAxis dataKey="month" tickLine={false} axisLine={false} tickMargin={8} />
                        <YAxis tickLine={false} axisLine={false} tickMargin={8} />
                        <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
                        <Bar dataKey="entries" radius={4}>
                             {barChartData.map((entry) => (
                                <Cell key={entry.month} fill="var(--color-entries)" />
                            ))}
                        </Bar>
                    </RechartsBarChart>
                </ChartContainer>
            ) : (
                <div className="h-[300px] flex items-center justify-center text-muted-foreground">
                    <p>No entries to display.</p>
                </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
