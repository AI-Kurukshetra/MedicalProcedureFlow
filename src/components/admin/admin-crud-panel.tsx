"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";

import { Button } from "@/components/ui/button";

type AdminUser = {
  id: string;
  email: string | null;
  role: "admin" | "physician" | "nurse" | "tech";
  specialty: string | null;
  created_at?: string | null;
};

type AdminTemplate = {
  id: string;
  name: string;
  specialty: string;
  fields_json: unknown[];
  created_at?: string | null;
};

type UserDraft = {
  email: string;
  role: AdminUser["role"];
  specialty: string;
};

type TemplateDraft = {
  name: string;
  specialty: string;
  fieldsJsonText: string;
};

function parseFieldsJson(value: string) {
  if (!value.trim()) {
    return [];
  }

  const parsed = JSON.parse(value);
  if (!Array.isArray(parsed)) {
    throw new Error("Fields JSON must be an array.");
  }

  return parsed as unknown[];
}

function formatTimestamp(value?: string | null) {
  if (!value) {
    return "--";
  }

  return new Date(value).toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function getTemplateFieldCount(fields: unknown) {
  return Array.isArray(fields) ? fields.length : 0;
}

export function AdminCrudPanel() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [templates, setTemplates] = useState<AdminTemplate[]>([]);
  const [userDrafts, setUserDrafts] = useState<Record<string, UserDraft>>({});
  const [templateDrafts, setTemplateDrafts] = useState<Record<string, TemplateDraft>>({});
  const [actionKey, setActionKey] = useState<string | null>(null);

  const [userSearch, setUserSearch] = useState("");
  const [templateSearch, setTemplateSearch] = useState("");
  const [expandedTemplateId, setExpandedTemplateId] = useState<string | null>(null);

  const [newUser, setNewUser] = useState({
    email: "",
    role: "physician" as AdminUser["role"],
    specialty: "",
    password: "",
  });

  const [newTemplate, setNewTemplate] = useState({
    name: "",
    specialty: "",
    fieldsJsonText: "[]",
  });

  async function loadData() {
    setLoading(true);

    try {
      const [usersResponse, templatesResponse] = await Promise.all([
        fetch("/api/users", { cache: "no-store" }),
        fetch("/api/templates", { cache: "no-store" }),
      ]);

      const usersData = (await usersResponse.json().catch(() => ({}))) as { users?: AdminUser[]; error?: string };
      const templatesData = (await templatesResponse.json().catch(() => ({}))) as {
        templates?: AdminTemplate[];
        error?: string;
      };

      if (!usersResponse.ok) {
        throw new Error(usersData.error ?? "Unable to load users.");
      }

      if (!templatesResponse.ok) {
        throw new Error(templatesData.error ?? "Unable to load templates.");
      }

      const usersList = usersData.users ?? [];
      const templatesList = templatesData.templates ?? [];

      setUsers(usersList);
      setTemplates(templatesList);

      setUserDrafts(
        Object.fromEntries(
          usersList.map((item) => [
            item.id,
            {
              email: item.email ?? "",
              role: item.role,
              specialty: item.specialty ?? "",
            },
          ]),
        ),
      );

      setTemplateDrafts(
        Object.fromEntries(
          templatesList.map((item) => [
            item.id,
            {
              name: item.name,
              specialty: item.specialty,
              fieldsJsonText: JSON.stringify(item.fields_json ?? [], null, 2),
            },
          ]),
        ),
      );
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Unable to load admin data.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void loadData();
  }, []);

  const filteredUsers = useMemo(() => {
    const query = userSearch.trim().toLowerCase();
    if (!query) {
      return users;
    }

    return users.filter((user) => {
      const email = user.email?.toLowerCase() ?? "";
      const role = user.role.toLowerCase();
      const specialty = user.specialty?.toLowerCase() ?? "";
      return email.includes(query) || role.includes(query) || specialty.includes(query);
    });
  }, [users, userSearch]);

  const filteredTemplates = useMemo(() => {
    const query = templateSearch.trim().toLowerCase();
    if (!query) {
      return templates;
    }

    return templates.filter((template) => {
      return (
        template.name.toLowerCase().includes(query) ||
        template.specialty.toLowerCase().includes(query) ||
        JSON.stringify(template.fields_json ?? []).toLowerCase().includes(query)
      );
    });
  }, [templates, templateSearch]);

  async function createUser() {
    if (!newUser.email.trim()) {
      toast.error("User email is required.");
      return;
    }

    setActionKey("create-user");

    try {
      const response = await fetch("/api/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: newUser.email.trim(),
          role: newUser.role,
          specialty: newUser.specialty.trim() || undefined,
          password: newUser.password.trim() || undefined,
        }),
      });

      const result = (await response.json().catch(() => ({}))) as AdminUser & { error?: string };

      if (!response.ok) {
        toast.error(result.error ?? "Unable to create user.");
        return;
      }

      setUsers((current) => [result, ...current]);
      setUserDrafts((current) => ({
        ...current,
        [result.id]: {
          email: result.email ?? "",
          role: result.role,
          specialty: result.specialty ?? "",
        },
      }));
      setNewUser({ email: "", role: "physician", specialty: "", password: "" });
      toast.success("User created.");
      router.refresh();
    } finally {
      setActionKey(null);
    }
  }

  async function updateUser(id: string) {
    const draft = userDrafts[id];
    if (!draft) {
      return;
    }

    setActionKey(`save-user-${id}`);

    try {
      const response = await fetch(`/api/users/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: draft.email.trim(),
          role: draft.role,
          specialty: draft.specialty.trim() || null,
        }),
      });

      const result = (await response.json().catch(() => ({}))) as AdminUser & { error?: string; warning?: string };

      if (!response.ok) {
        toast.error(result.error ?? "Unable to update user.");
        return;
      }

      setUsers((current) => current.map((item) => (item.id === id ? { ...item, ...result } : item)));
      toast.success(result.warning ?? "User updated.");
      router.refresh();
    } finally {
      setActionKey(null);
    }
  }

  async function deleteUser(id: string) {
    const proceed = window.confirm("Delete this user?");
    if (!proceed) {
      return;
    }

    setActionKey(`delete-user-${id}`);

    try {
      const response = await fetch(`/api/users/${id}`, { method: "DELETE" });
      const result = (await response.json().catch(() => ({}))) as { error?: string; warning?: string };

      if (!response.ok) {
        toast.error(result.error ?? "Unable to delete user.");
        return;
      }

      setUsers((current) => current.filter((item) => item.id !== id));
      setUserDrafts((current) => {
        const next = { ...current };
        delete next[id];
        return next;
      });
      toast.success(result.warning ?? "User deleted.");
      router.refresh();
    } finally {
      setActionKey(null);
    }
  }

  async function createTemplate() {
    if (!newTemplate.name.trim() || !newTemplate.specialty.trim()) {
      toast.error("Template name and specialty are required.");
      return;
    }

    let fields_json: unknown[] = [];
    try {
      fields_json = parseFieldsJson(newTemplate.fieldsJsonText);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Invalid fields JSON.");
      return;
    }

    setActionKey("create-template");

    try {
      const response = await fetch("/api/templates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newTemplate.name.trim(),
          specialty: newTemplate.specialty.trim(),
          fields_json,
        }),
      });

      const result = (await response.json().catch(() => ({}))) as AdminTemplate & { error?: string };

      if (!response.ok) {
        toast.error(result.error ?? "Unable to create template.");
        return;
      }

      setTemplates((current) => [result, ...current]);
      setTemplateDrafts((current) => ({
        ...current,
        [result.id]: {
          name: result.name,
          specialty: result.specialty,
          fieldsJsonText: JSON.stringify(result.fields_json ?? [], null, 2),
        },
      }));
      setNewTemplate({ name: "", specialty: "", fieldsJsonText: "[]" });
      toast.success("Template created.");
      router.refresh();
    } finally {
      setActionKey(null);
    }
  }

  async function updateTemplate(id: string) {
    const draft = templateDrafts[id];
    if (!draft) {
      return;
    }

    let fields_json: unknown[] = [];
    try {
      fields_json = parseFieldsJson(draft.fieldsJsonText);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Invalid fields JSON.");
      return;
    }

    setActionKey(`save-template-${id}`);

    try {
      const response = await fetch(`/api/templates/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: draft.name.trim(),
          specialty: draft.specialty.trim(),
          fields_json,
        }),
      });

      const result = (await response.json().catch(() => ({}))) as AdminTemplate & { error?: string };

      if (!response.ok) {
        toast.error(result.error ?? "Unable to update template.");
        return;
      }

      setTemplates((current) => current.map((item) => (item.id === id ? { ...item, ...result } : item)));
      toast.success("Template updated.");
      router.refresh();
    } finally {
      setActionKey(null);
    }
  }

  async function deleteTemplate(id: string) {
    const proceed = window.confirm("Delete this template?");
    if (!proceed) {
      return;
    }

    setActionKey(`delete-template-${id}`);

    try {
      const response = await fetch(`/api/templates/${id}`, { method: "DELETE" });
      const result = (await response.json().catch(() => ({}))) as { error?: string };

      if (!response.ok) {
        toast.error(result.error ?? "Unable to delete template.");
        return;
      }

      setTemplates((current) => current.filter((item) => item.id !== id));
      setTemplateDrafts((current) => {
        const next = { ...current };
        delete next[id];
        return next;
      });
      if (expandedTemplateId === id) {
        setExpandedTemplateId(null);
      }
      toast.success("Template deleted.");
      router.refresh();
    } finally {
      setActionKey(null);
    }
  }

  return (
    <div className="space-y-6">
      <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_12px_40px_rgba(15,23,42,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="headline-font text-2xl font-bold tracking-tight text-slate-950">Users</h2>
          <span className="text-sm text-slate-500">
            {filteredUsers.length}/{users.length} records
          </span>
        </div>

        <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Create User</p>
          <div className="mt-3 grid gap-2 lg:grid-cols-[1.5fr_0.9fr_1fr_1fr_auto]">
            <input
              placeholder="Email"
              value={newUser.email}
              onChange={(event) => setNewUser((current) => ({ ...current, email: event.target.value }))}
              className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm"
            />
            <select
              value={newUser.role}
              onChange={(event) =>
                setNewUser((current) => ({ ...current, role: event.target.value as AdminUser["role"] }))
              }
              className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm"
            >
              <option value="admin">Admin</option>
              <option value="physician">Physician</option>
              <option value="nurse">Nurse</option>
              <option value="tech">Tech</option>
            </select>
            <input
              placeholder="Specialty (optional)"
              value={newUser.specialty}
              onChange={(event) => setNewUser((current) => ({ ...current, specialty: event.target.value }))}
              className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm"
            />
            <input
              placeholder="Password (optional)"
              value={newUser.password}
              onChange={(event) => setNewUser((current) => ({ ...current, password: event.target.value }))}
              className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm"
            />
            <Button type="button" onClick={createUser} disabled={actionKey === "create-user"} className="h-10">
              {actionKey === "create-user" ? "Creating..." : "Create"}
            </Button>
          </div>
        </div>

        <div className="mt-4">
          <input
            value={userSearch}
            onChange={(event) => setUserSearch(event.target.value)}
            placeholder="Search users by email, role, specialty"
            className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
          />
        </div>

        <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full min-w-[920px] border-collapse text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-3 py-3 text-left font-medium">Email</th>
                <th className="px-3 py-3 text-left font-medium">Role</th>
                <th className="px-3 py-3 text-left font-medium">Specialty</th>
                <th className="px-3 py-3 text-left font-medium">Created</th>
                <th className="px-3 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td className="px-3 py-6 text-slate-500" colSpan={5}>
                    Loading users...
                  </td>
                </tr>
              ) : filteredUsers.length ? (
                filteredUsers.map((user) => {
                  const draft = userDrafts[user.id] ?? {
                    email: user.email ?? "",
                    role: user.role,
                    specialty: user.specialty ?? "",
                  };
                  const saving = actionKey === `save-user-${user.id}`;
                  const deleting = actionKey === `delete-user-${user.id}`;

                  return (
                    <tr key={user.id} className="border-t border-slate-200 align-top">
                      <td className="px-3 py-3">
                        <input
                          value={draft.email}
                          onChange={(event) =>
                            setUserDrafts((current) => ({
                              ...current,
                              [user.id]: { ...draft, email: event.target.value },
                            }))
                          }
                          className="h-9 w-full rounded-lg border border-slate-200 px-2"
                        />
                      </td>
                      <td className="px-3 py-3">
                        <select
                          value={draft.role}
                          onChange={(event) =>
                            setUserDrafts((current) => ({
                              ...current,
                              [user.id]: { ...draft, role: event.target.value as AdminUser["role"] },
                            }))
                          }
                          className="h-9 w-full rounded-lg border border-slate-200 px-2"
                        >
                          <option value="admin">Admin</option>
                          <option value="physician">Physician</option>
                          <option value="nurse">Nurse</option>
                          <option value="tech">Tech</option>
                        </select>
                      </td>
                      <td className="px-3 py-3">
                        <input
                          value={draft.specialty}
                          onChange={(event) =>
                            setUserDrafts((current) => ({
                              ...current,
                              [user.id]: { ...draft, specialty: event.target.value },
                            }))
                          }
                          placeholder="Specialty"
                          className="h-9 w-full rounded-lg border border-slate-200 px-2"
                        />
                      </td>
                      <td className="px-3 py-3 text-slate-600">{formatTimestamp(user.created_at)}</td>
                      <td className="px-3 py-3">
                        <div className="flex justify-end gap-2">
                          <Button type="button" size="sm" onClick={() => updateUser(user.id)} disabled={saving || deleting}>
                            {saving ? "Saving..." : "Save"}
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="border-rose-300 text-rose-700"
                            onClick={() => deleteUser(user.id)}
                            disabled={saving || deleting}
                          >
                            {deleting ? "Deleting..." : "Delete"}
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td className="px-3 py-6 text-slate-500" colSpan={5}>
                    No users found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      <section className="rounded-[2rem] border border-slate-200 bg-white p-6 shadow-[0_12px_40px_rgba(15,23,42,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="headline-font text-2xl font-bold tracking-tight text-slate-950">Templates</h2>
          <span className="text-sm text-slate-500">
            {filteredTemplates.length}/{templates.length} records
          </span>
        </div>

        <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-4">
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-slate-500">Create Template</p>
          <div className="mt-3 grid gap-2 lg:grid-cols-[1.2fr_1fr]">
            <input
              placeholder="Template name"
              value={newTemplate.name}
              onChange={(event) => setNewTemplate((current) => ({ ...current, name: event.target.value }))}
              className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm"
            />
            <input
              placeholder="Specialty"
              value={newTemplate.specialty}
              onChange={(event) => setNewTemplate((current) => ({ ...current, specialty: event.target.value }))}
              className="h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm"
            />
          </div>
          <textarea
            rows={4}
            value={newTemplate.fieldsJsonText}
            onChange={(event) => setNewTemplate((current) => ({ ...current, fieldsJsonText: event.target.value }))}
            className="mt-2 w-full rounded-lg border border-slate-200 bg-white p-3 text-xs"
            placeholder='[{"name":"findings","type":"textarea","label":"Findings","required":true}]'
          />
          <div className="mt-2 flex justify-end">
            <Button type="button" onClick={createTemplate} disabled={actionKey === "create-template"}>
              {actionKey === "create-template" ? "Creating..." : "Create template"}
            </Button>
          </div>
        </div>

        <div className="mt-4">
          <input
            value={templateSearch}
            onChange={(event) => setTemplateSearch(event.target.value)}
            placeholder="Search templates by name, specialty, or JSON"
            className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm"
          />
        </div>

        <div className="mt-4 overflow-x-auto rounded-2xl border border-slate-200">
          <table className="w-full min-w-[960px] border-collapse text-sm">
            <thead className="bg-slate-50 text-slate-600">
              <tr>
                <th className="px-3 py-3 text-left font-medium">Name</th>
                <th className="px-3 py-3 text-left font-medium">Specialty</th>
                <th className="px-3 py-3 text-left font-medium">Fields</th>
                <th className="px-3 py-3 text-left font-medium">Created</th>
                <th className="px-3 py-3 text-right font-medium">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td className="px-3 py-6 text-slate-500" colSpan={5}>
                    Loading templates...
                  </td>
                </tr>
              ) : filteredTemplates.length ? (
                filteredTemplates.map((template) => {
                  const draft = templateDrafts[template.id] ?? {
                    name: template.name,
                    specialty: template.specialty,
                    fieldsJsonText: JSON.stringify(template.fields_json ?? [], null, 2),
                  };
                  const saving = actionKey === `save-template-${template.id}`;
                  const deleting = actionKey === `delete-template-${template.id}`;
                  const expanded = expandedTemplateId === template.id;

                  return (
                    <Fragment key={template.id}>
                      <tr className="border-t border-slate-200 align-top">
                        <td className="px-3 py-3">
                          <input
                            value={draft.name}
                            onChange={(event) =>
                              setTemplateDrafts((current) => ({
                                ...current,
                                [template.id]: { ...draft, name: event.target.value },
                              }))
                            }
                            className="h-9 w-full rounded-lg border border-slate-200 px-2"
                          />
                        </td>
                        <td className="px-3 py-3">
                          <input
                            value={draft.specialty}
                            onChange={(event) =>
                              setTemplateDrafts((current) => ({
                                ...current,
                                [template.id]: { ...draft, specialty: event.target.value },
                              }))
                            }
                            className="h-9 w-full rounded-lg border border-slate-200 px-2"
                          />
                        </td>
                        <td className="px-3 py-3 text-slate-600">
                          {getTemplateFieldCount(template.fields_json)} field(s)
                        </td>
                        <td className="px-3 py-3 text-slate-600">{formatTimestamp(template.created_at)}</td>
                        <td className="px-3 py-3">
                          <div className="flex justify-end gap-2">
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              onClick={() => setExpandedTemplateId((current) => (current === template.id ? null : template.id))}
                            >
                              {expanded ? "Hide JSON" : "Edit JSON"}
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              onClick={() => updateTemplate(template.id)}
                              disabled={saving || deleting}
                            >
                              {saving ? "Saving..." : "Save"}
                            </Button>
                            <Button
                              type="button"
                              size="sm"
                              variant="outline"
                              className="border-rose-300 text-rose-700"
                              onClick={() => deleteTemplate(template.id)}
                              disabled={saving || deleting}
                            >
                              {deleting ? "Deleting..." : "Delete"}
                            </Button>
                          </div>
                        </td>
                      </tr>
                      {expanded ? (
                        <tr className="border-t border-slate-100 bg-slate-50/50">
                          <td className="px-3 py-3" colSpan={5}>
                            <textarea
                              rows={6}
                              value={draft.fieldsJsonText}
                              onChange={(event) =>
                                setTemplateDrafts((current) => ({
                                  ...current,
                                  [template.id]: { ...draft, fieldsJsonText: event.target.value },
                                }))
                              }
                              className="w-full rounded-lg border border-slate-200 bg-white p-3 font-mono text-xs"
                            />
                          </td>
                        </tr>
                      ) : null}
                    </Fragment>
                  );
                })
              ) : (
                <tr>
                  <td className="px-3 py-6 text-slate-500" colSpan={5}>
                    No templates found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
