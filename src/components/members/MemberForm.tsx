"use client";

import { useState } from "react";
import { toast } from "sonner";
import { Loader2, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Member } from "@/types";

interface MemberFormProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  member?: Member;
}

export function MemberForm({ open, onClose, onSuccess, member }: MemberFormProps) {
  const [name, setName] = useState(member?.name ?? "");
  const [phone, setPhone] = useState(member?.phone ?? "");
  const [apikey, setApikey] = useState(member?.callmebot_apikey ?? "");
  const [loading, setLoading] = useState(false);

  const isEdit = Boolean(member);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !phone.trim()) return;
    setLoading(true);
    try {
      const url = isEdit ? `/api/members/${member!.id}` : "/api/members";
      const method = isEdit ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          phone: phone.trim(),
          callmebot_apikey: apikey.trim() || null,
        }),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Error al guardar");
      }
      toast.success(isEdit ? "Miembro actualizado" : "Miembro agregado");
      onSuccess();
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Error inesperado");
    } finally {
      setLoading(false);
    }
  }

  function handleOpenChange(v: boolean) {
    if (!v) {
      setName(member?.name ?? "");
      setPhone(member?.phone ?? "");
      setApikey(member?.callmebot_apikey ?? "");
      onClose();
    }
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="rounded-2xl max-w-sm mx-auto">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Editar miembro" : "Nuevo miembro"}</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          <div className="space-y-1.5">
            <Label htmlFor="member-name">Nombre</Label>
            <Input
              id="member-name"
              placeholder="ej. María"
              value={name}
              onChange={(e) => setName(e.target.value)}
              autoFocus
              className="rounded-xl"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="member-phone">Teléfono (con código de país)</Label>
            <Input
              id="member-phone"
              placeholder="ej. 5491112345678"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="rounded-xl"
            />
            <p className="text-xs text-muted-foreground">
              Sin +, sin espacios. Ej: 5491112345678
            </p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="member-apikey">
              CallMeBot API Key{" "}
              <span className="text-muted-foreground font-normal">(opcional)</span>
            </Label>
            <Input
              id="member-apikey"
              placeholder="tu apikey de CallMeBot"
              value={apikey}
              onChange={(e) => setApikey(e.target.value)}
              className="rounded-xl"
            />
            <div className="bg-accent/60 rounded-xl p-3 space-y-1">
              <p className="text-xs font-medium text-accent-foreground">
                ¿Cómo obtener tu API key gratis?
              </p>
              <ol className="text-xs text-muted-foreground space-y-0.5 list-decimal list-inside">
                <li>Guardá el contacto <strong>+34 621 371 153</strong> en tu teléfono</li>
                <li>Enviáles por WhatsApp: <em>I allow callmebot to send me messages</em></li>
                <li>Recibirás tu API key por WhatsApp (puede tardar hasta 2 min)</li>
              </ol>
            </div>
          </div>
          <Button
            type="submit"
            disabled={loading || !name.trim() || !phone.trim()}
            className="w-full rounded-xl"
          >
            {loading && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            {isEdit ? "Guardar cambios" : "Agregar miembro"}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
