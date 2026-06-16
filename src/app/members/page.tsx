"use client";

import { useEffect, useState } from "react";
import { Plus, Send, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/layout/PageHeader";
import { MemberCard } from "@/components/members/MemberCard";
import { MemberForm } from "@/components/members/MemberForm";
import { Member } from "@/types";

export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [addOpen, setAddOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);

  async function fetchMembers() {
    const res = await fetch("/api/members");
    setMembers(await res.json());
    setLoading(false);
  }

  useEffect(() => { fetchMembers(); }, []);

  async function handleSendSummary() {
    setSending(true);
    try {
      const res = await fetch("/api/whatsapp/send", { method: "POST" });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success(`Resumen enviado a ${data.sent} miembro${data.sent !== 1 ? "s" : ""}`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error al enviar");
    } finally {
      setSending(false);
    }
  }

  const withWhatsapp = members.filter((m) => m.callmebot_apikey);

  return (
    <>
      <PageHeader
        title="Miembros"
        subtitle={`${members.length} miembro${members.length !== 1 ? "s" : ""} en el hogar`}
        action={
          <Button onClick={() => setAddOpen(true)} size="sm" className="rounded-xl gap-1.5">
            <Plus className="w-4 h-4" /> Nuevo
          </Button>
        }
      />

      {loading ? (
        <div className="space-y-3">
          {[...Array(2)].map((_, i) => (
            <div key={i} className="h-20 bg-white rounded-2xl animate-pulse border border-border" />
          ))}
        </div>
      ) : members.length === 0 ? (
        <div className="bg-white rounded-2xl p-10 shadow-sm border border-border text-center">
          <p className="text-3xl mb-3">👥</p>
          <p className="text-sm font-medium text-muted-foreground">
            No hay miembros aún. ¡Agrega el primero!
          </p>
          <Button onClick={() => setAddOpen(true)} className="mt-4 rounded-xl">
            Agregar miembro
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {members.map((member) => (
            <MemberCard key={member.id} member={member} onRefresh={fetchMembers} />
          ))}
        </div>
      )}

      {members.length > 0 && (
        <div className="mt-6 bg-white rounded-2xl p-4 shadow-sm border border-border space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-semibold">Resumen semanal de WhatsApp</p>
              <p className="text-xs text-muted-foreground">
                {withWhatsapp.length > 0
                  ? `${withWhatsapp.length} miembro${withWhatsapp.length !== 1 ? "s" : ""} con WhatsApp configurado`
                  : "Ningún miembro tiene WhatsApp configurado"}
              </p>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={handleSendSummary}
              disabled={sending || withWhatsapp.length === 0}
              className="rounded-xl gap-1.5"
            >
              {sending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Send className="w-4 h-4" />
              )}
              Enviar ahora
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            El resumen se envía automáticamente todos los lunes a las 9 AM. Para configurar WhatsApp, cada miembro debe guardar el contacto <strong>+34 621 371 153</strong> y enviarle el mensaje <em>I allow callmebot to send me messages</em>.
          </p>
        </div>
      )}

      <MemberForm
        open={addOpen}
        onClose={() => setAddOpen(false)}
        onSuccess={fetchMembers}
      />
    </>
  );
}
