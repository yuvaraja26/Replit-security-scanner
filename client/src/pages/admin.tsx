import { useAdminStats, useAdminUsers } from "@/hooks/use-scans";
import { Layout } from "@/components/layout";
import { Card, Badge, cn } from "@/components/ui-components";
import { Users, FileSearch, ShieldAlert, BarChart3, Database } from "lucide-react";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';

export default function AdminPage() {
  const { data: stats } = useAdminStats();
  const { data: users } = useAdminUsers();

  const data = [
    { name: 'Mon', scans: 4 },
    { name: 'Tue', scans: 3 },
    { name: 'Wed', scans: 7 },
    { name: 'Thu', scans: 5 },
    { name: 'Fri', scans: 8 },
    { name: 'Sat', scans: 2 },
    { name: 'Sun', scans: 1 },
  ];

  return (
    <Layout>
      <div className="mb-8">
        <h1 className="text-3xl font-display font-bold text-white">Admin Console</h1>
        <p className="text-muted-foreground mt-1">System monitoring and user management</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card className="bg-primary/5 border-primary/20">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-lg bg-primary/20 text-primary">
              <FileSearch className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Scans</p>
              <h3 className="text-2xl font-bold">{stats?.totalScans || 0}</h3>
            </div>
          </div>
        </Card>
        
        <Card className="bg-purple-500/5 border-purple-500/20">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-lg bg-purple-500/20 text-purple-500">
              <Users className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Total Users</p>
              <h3 className="text-2xl font-bold">{stats?.totalUsers || 0}</h3>
            </div>
          </div>
        </Card>

        <Card className="bg-destructive/5 border-destructive/20">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-lg bg-destructive/20 text-destructive">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Vulnerabilities</p>
              <h3 className="text-2xl font-bold">{stats?.vulnerabilitiesFound || 0}</h3>
            </div>
          </div>
        </Card>

        <Card className="bg-green-500/5 border-green-500/20">
          <div className="flex items-center gap-4">
            <div className="p-3 rounded-lg bg-green-500/20 text-green-500">
              <Database className="w-6 h-6" />
            </div>
            <div>
              <p className="text-sm text-muted-foreground">System Status</p>
              <h3 className="text-2xl font-bold">Healthy</h3>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="h-[400px]">
          <h3 className="text-lg font-semibold mb-6 flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-muted-foreground" />
            Scan Activity
          </h3>
          <ResponsiveContainer width="100%" height="85%">
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
              <XAxis dataKey="name" stroke="#6B7280" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="#6B7280" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip 
                contentStyle={{ backgroundColor: '#1F2933', borderColor: 'rgba(255,255,255,0.1)', borderRadius: '8px' }}
                itemStyle={{ color: '#E5E7EB' }}
                cursor={{ fill: 'rgba(255,255,255,0.05)' }}
              />
              <Bar dataKey="scans" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </Card>

        <Card className="h-[400px] flex flex-col">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-muted-foreground" />
            Recent Users
          </h3>
          <div className="flex-1 overflow-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/30 sticky top-0">
                <tr>
                  <th className="text-left py-3 px-4 text-muted-foreground font-medium">Username</th>
                  <th className="text-left py-3 px-4 text-muted-foreground font-medium">Role</th>
                  <th className="text-left py-3 px-4 text-muted-foreground font-medium">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/50">
                {users?.map((user) => (
                  <tr key={user.id} className="hover:bg-muted/20 transition-colors">
                    <td className="py-3 px-4">{user.username}</td>
                    <td className="py-3 px-4">
                      <Badge variant={user.role === 'admin' ? 'default' : 'outline'}>
                        {user.role}
                      </Badge>
                    </td>
                    <td className="py-3 px-4 text-muted-foreground">
                      {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </Layout>
  );
}
