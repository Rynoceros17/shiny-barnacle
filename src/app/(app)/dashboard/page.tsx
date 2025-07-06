"use client"

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartLegend, ChartLegendContent } from '@/components/ui/chart';
import { Bar, BarChart as RechartsBarChart, Line, LineChart as RechartsLineChart, Pie, PieChart as RechartsPieChart, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend as RechartsLegend, Cell } from 'recharts';

const lineChartData = [
  { date: '2024-07-01', 'Variant A': 4000, 'Variant B': 2400 },
  { date: '2024-07-02', 'Variant A': 3000, 'Variant B': 1398 },
  { date: '2024-07-03', 'Variant A': 2000, 'Variant B': 9800 },
  { date: '2024-07-04', 'Variant A': 2780, 'Variant B': 3908 },
  { date: '2024-07-05', 'Variant A': 1890, 'Variant B': 4800 },
  { date: '2024-07-06', 'Variant A': 2390, 'Variant B': 3800 },
  { date: '2024-07-07', 'Variant A': 3490, 'Variant B': 4300 },
];

const barChartData = [
    { name: 'Feature 1', engagement: 65 },
    { name: 'Feature 2', engagement: 59 },
    { name: 'Feature 3', engagement: 80 },
    { name: 'Feature 4', engagement: 81 },
    { name: 'Feature 5', engagement: 56 },
];

const pieChartData = [
    { name: 'New Users', value: 400, key: "new-users" },
    { name: 'Returning', value: 300, key: "returning-users" },
    { name: 'Inactive', value: 200, key: "inactive-users" },
];

const chartConfig = {
    'Variant A': { label: 'Variant A', color: 'hsl(var(--chart-1))' },
    'Variant B': { label: 'Variant B', color: 'hsl(var(--chart-2))' },
    engagement: { label: 'Engagement', color: 'hsl(var(--chart-1))' },
    'new-users': { label: 'New Users', color: 'hsl(var(--chart-2))' },
    'returning-users': { label: 'Returning Users', color: 'hsl(var(--chart-3))' },
    'inactive-users': { label: 'Inactive Users', color: 'hsl(var(--chart-4))' },
} as const

export default function DashboardPage() {
  return (
    <div className="space-y-8">
      <header>
        <h1 className="text-3xl font-bold font-headline">Reporting Dashboard</h1>
        <p className="text-muted-foreground">Overview of your A/B test performance.</p>
      </header>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Active Tests</CardTitle>
            <CardDescription>Total number of ongoing tests.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold">5</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Completed Tests</CardTitle>
            <CardDescription>Tests that have concluded.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold">23</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Total Features</CardTitle>
            <CardDescription>Features available for testing.</CardDescription>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold">12</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Conversion Rate Over Time</CardTitle>
            <CardDescription>"New CTA Button" Test</CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="h-[300px] w-full">
              <RechartsLineChart data={lineChartData} margin={{ left: -20, right: 10 }}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="date" tickLine={false} axisLine={false} tickMargin={8} />
                <YAxis tickLine={false} axisLine={false} tickMargin={8} />
                <ChartTooltip cursor={false} content={<ChartTooltipContent indicator="dot" />} />
                <Line dataKey="Variant A" type="monotone" stroke="var(--color-Variant A)" strokeWidth={2} dot={true} />
                <Line dataKey="Variant B" type="monotone" stroke="var(--color-Variant B)" strokeWidth={2} dot={true} />
                <RechartsLegend content={<ChartLegendContent />} />
              </RechartsLineChart>
            </ChartContainer>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>User Segmentation</CardTitle>
            <CardDescription>Breakdown of user types for Q3 2024.</CardDescription>
          </CardHeader>
          <CardContent className="flex items-center justify-center">
            <ChartContainer config={chartConfig} className="h-[300px] w-full max-w-sm">
                <RechartsPieChart>
                    <ChartTooltip content={<ChartTooltipContent nameKey="name" />} />
                    <Pie data={pieChartData} dataKey="value" nameKey="name" innerRadius={60} strokeWidth={5}>
                        {pieChartData.map((entry) => (
                          <Cell key={entry.key} fill={`var(--color-${entry.key})`} />
                        ))}
                    </Pie>
                    <RechartsLegend content={<ChartLegendContent nameKey="name" />} />
                </RechartsPieChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
