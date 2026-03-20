import React from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { base44 } from "@/api/base44Client";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export default function UsersPanel() {
  const qc = useQueryClient();
  const { data: users = [] } = useQuery({
    queryKey: ["founder_users"],
    queryFn: () => base44.entities.User.list("-updated_date", 200),
    staleTime: 60_000,
  });

  const updateRole = useMutation({
    mutationFn: ({ id, role }) => base44.entities.User.update(id, { role }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["founder_users"] }),
  });

  return (
    <Card className="border-2">
      <CardContent className="p-4 space-y-3">
        <h3 className="font-bold text-lg">Users</h3>
        <div className="overflow-auto">
          <table className="min-w-full text-sm">
            <thead>
              <tr className="text-left border-b">
                <th className="py-2 px-2">Name</th>
                <th className="py-2 px-2">Email</th>
                <th className="py-2 px-2">Role</th>
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u.id} className="border-b">
                  <td className="py-2 px-2 whitespace-nowrap">{u.full_name || "-"}</td>
                  <td className="py-2 px-2 whitespace-nowrap">{u.email}</td>
                  <td className="py-2 px-2">
                    <Select value={u.role} onValueChange={(val) => updateRole.mutate({ id: u.id, role: val })}>
                      <SelectTrigger className="w-36"><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="user">user</SelectItem>
                        <SelectItem value="admin">admin</SelectItem>
                      </SelectContent>
                    </Select>
                  </td>
                </tr>
              ))}
              {users.length === 0 && (
                <tr><td colSpan={3} className="text-center py-6 text-gray-500">No users</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}