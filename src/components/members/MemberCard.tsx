"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Pencil, Trash2, Loader2, MessageCircle, CheckCircle2 } from "lucide-react";
import { Member } from "@/types";
import { MemberForm } from "./MemberForm";

interface MemberCardProps {
  member: Member;
  onRefresh: () => void;
}

export function MemberCard({ member, onRefresh }: MemberCardProps) {
  const [editOpen, setEditOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  async function handleDelete() {
    if (!confirm(`¿Eliminar a "${member.name}"?`)) return;
    setDeleteLoading(true);
    try {
      const res = await fetch(`/api/members/${member.id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Error al eliminar");
      toast.success("Miembro eliminado");
      onRefresh();
    } catch {
      toast.error("No se pudo eliminar");
    } finally {
      setDeleteLoading(false);
    }
  }

  const maskedPhone =
    member.phone.length > 6
      ? member.phone.slice(0, 4) + "****" + member.phone.slice(-3)
      : member.phone;

  return (
    <>
      <div className="bg-white rounded-2xl p-4 shadow-sm border border-border">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg flex-shrink-0">
            {member.name.charAt(0).toUpperCase()}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold">{member.name}</p>
            <p className="text-xs text-muted-foreground">{maskedPhone}</p>
          </div>

          <div className="flex items-center gap-1">
            {member.callmebot_apikey ? (
              <span
                title="WhatsApp conectado"
                className="w-7 h-7 rounded-full bg-emerald-50 flex items-center justify-center"
              >
                <CheckCircle2 className="w-4 h-4 text-emerald-500" />
              </span>
            ) : (
              <span
                title="WhatsApp no configurado"
                className="w-7 h-7 rounded-full bg-muted flex items-center justify-center"
              >
                <MessageCircle className="w-4 h-4 text-muted-foreground" />
              </span>
            )}
            <button
              onClick={() => setEditOpen(true)}
              className="w-8 h-8 rounded-lg hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
            >
              <Pencil className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleDelete}
              disabled={deleteLoading}
              className="w-8 h-8 rounded-lg hover:bg-destructive/10 flex items-center justify-center text-muted-foreground hover:text-destructive transition-colors"
            >
              {deleteLoading ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Trash2 className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>

      <MemberForm
        open={editOpen}
        onClose={() => setEditOpen(false)}
        onSuccess={onRefresh}
        member={member}
      />
    </>
  );
}
