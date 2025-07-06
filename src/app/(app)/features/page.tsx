"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

const features = [
  { id: 'feat_1', name: 'New Checkout Flow', description: 'A redesigned multi-step checkout process.', status: 'active', coverage: 50 },
  { id: 'feat_2', name: 'AI Product Recommendations', description: 'Shows personalized recommendations on the homepage.', status: 'active', coverage: 100 },
  { id: 'feat_3', name: 'Social Login (Google)', description: 'Allows users to sign in with their Google account.', status: 'inactive', coverage: 0 },
  { id: 'feat_4', name: 'Subscription Model', description: 'Introduces monthly and yearly subscription plans.', status: 'dev', coverage: 0 },
  { id: 'feat_5', name: 'Gamified User Onboarding', description: 'An interactive tutorial for new users.', status: 'active', coverage: 25 },
  { id: 'feat_6', name: 'Dark Mode', description: 'A dark theme for the user interface.', status: 'inactive', coverage: 0 },
];

export default function FeaturesPage() {
  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
            <h1 className="text-3xl font-bold font-headline">Feature Toggles</h1>
            <p className="text-muted-foreground">Dynamically enable or disable features for testing.</p>
        </div>
        <Button>Add New Feature</Button>
      </div>
      
      <div className="border rounded-lg shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-[40%]">Feature</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Coverage</TableHead>
              <TableHead className="text-center w-[100px]">Enabled</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {features.map((feature) => (
              <TableRow key={feature.id}>
                <TableCell>
                  <div className="font-medium">{feature.name}</div>
                  <div className="text-sm text-muted-foreground">{feature.description}</div>
                </TableCell>
                <TableCell>
                  <Badge variant={
                    feature.status === 'active' ? 'default' :
                    feature.status === 'dev' ? 'outline' : 'secondary'
                  }>
                    {feature.status}
                  </Badge>
                </TableCell>
                <TableCell className="text-right font-mono">{feature.coverage}%</TableCell>
                <TableCell className="text-center">
                  <Switch
                    checked={feature.status === 'active'}
                    aria-label={`Toggle ${feature.name}`}
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  )
}
