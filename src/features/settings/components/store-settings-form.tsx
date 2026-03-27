"use client";

import type { ReactNode } from "react";
import {
  useActionState,
  useEffect,
  useMemo,
  useRef,
  useState,
  useTransition,
} from "react";
import { ImagePlus, Loader2, Upload } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import {
  upsertStoreSettingsAction,
  uploadStoreBrandAssetAction,
} from "@/actions/settings";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { ActionSubmitButton } from "@/features/shared/components/action-submit-button";
import { initialActionState } from "@/features/shared/action-state";
import { cn } from "@/lib/utils";
import type { StoreSettingsSnapshot } from "@/services/store-settings-service";

interface StoreSettingsFormProps {
  initialSettings: StoreSettingsSnapshot;
}

export function StoreSettingsForm({ initialSettings }: StoreSettingsFormProps) {
  const router = useRouter();
  const [state, formAction] = useActionState(upsertStoreSettingsAction, initialActionState);
  const lastToastKey = useRef<string>("");

  useEffect(() => {
    if (!state.message) {
      return;
    }

    const toastKey = `${state.status}:${state.message}`;

    if (lastToastKey.current === toastKey) {
      return;
    }

    lastToastKey.current = toastKey;

    if (state.status === "success") {
      toast.success(state.message);
      router.refresh();
      return;
    }

    toast.error(state.message);
  }, [router, state.message, state.status]);

  const values = useMemo(
    () => ({
      storeName: String(state.values?.storeName ?? initialSettings.storeName ?? ""),
      displayName: String(
        state.values?.displayName ?? initialSettings.storeDisplayName ?? "",
      ),
      logoUrl: String(state.values?.logoUrl ?? initialSettings.logoUrl ?? ""),
      faviconUrl: String(state.values?.faviconUrl ?? initialSettings.faviconUrl ?? ""),
      whatsappNumber: String(
        state.values?.whatsappNumber ?? initialSettings.whatsappNumber ?? "",
      ),
      messageSignature: String(
        state.values?.messageSignature ?? initialSettings.messageSignature ?? "",
      ),
      businessHours: String(
        state.values?.businessHours ?? initialSettings.businessHours ?? "",
      ),
      minimumOrderAmount: Number(
        state.values?.minimumOrderAmount ?? initialSettings.minimumOrderAmount ?? 0,
      ),
      baseDeliveryFee: Number(
        state.values?.baseDeliveryFee ?? initialSettings.baseDeliveryFee ?? 0,
      ),
      institutionalMessage: String(
        state.values?.institutionalMessage ??
          initialSettings.institutionalMessage ??
          "",
      ),
      checkoutNote: String(state.values?.checkoutNote ?? initialSettings.checkoutNote ?? ""),
      defaultSupportMessage: String(
        state.values?.defaultSupportMessage ??
          initialSettings.defaultSupportMessage ??
          "",
      ),
      defaultDeliveryMessage: String(
        state.values?.defaultDeliveryMessage ??
          initialSettings.defaultDeliveryMessage ??
          "",
      ),
      estimatedPrepTimeMinutes: Number(
        state.values?.estimatedPrepTimeMinutes ??
          initialSettings.estimatedPrepTimeMinutes ??
          12,
      ),
      deliveryRadiusKm: Number(
        state.values?.deliveryRadiusKm ?? initialSettings.deliveryRadiusKm ?? 5,
      ),
      supportsPickup: Boolean(
        state.values?.supportsPickup ?? initialSettings.supportsPickup ?? true,
      ),
      supportsDelivery: Boolean(
        state.values?.supportsDelivery ?? initialSettings.supportsDelivery ?? true,
      ),
      isOpen: Boolean(state.values?.isOpen ?? initialSettings.isOpen ?? true),
    }),
    [initialSettings, state.values],
  );

  return (
    <section className="workspace-form-shell p-5">
      <div className="space-y-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
            Loja
          </p>
          <h2 className="mt-1.5 font-heading text-xl font-semibold tracking-tight text-foreground">
            Dados principais da loja
          </h2>
        </div>

        <StoreSettingsFields
          key={`${values.logoUrl}:${values.faviconUrl}:${values.storeName}:${values.displayName}`}
          values={values}
          fieldErrors={state.fieldErrors}
          formAction={formAction}
        />
      </div>
    </section>
  );
}

function StoreSettingsFields({
  values,
  fieldErrors,
  formAction,
}: {
  values: {
    storeName: string;
    displayName: string;
    logoUrl: string;
    faviconUrl: string;
    whatsappNumber: string;
    messageSignature: string;
    businessHours: string;
    minimumOrderAmount: number;
    baseDeliveryFee: number;
    institutionalMessage: string;
    checkoutNote: string;
    defaultSupportMessage: string;
    defaultDeliveryMessage: string;
    estimatedPrepTimeMinutes: number;
    deliveryRadiusKm: number;
    supportsPickup: boolean;
    supportsDelivery: boolean;
    isOpen: boolean;
  };
  fieldErrors: Record<string, string[] | undefined> | undefined;
  formAction: (payload: FormData) => void;
}) {
  const [supportsPickup, setSupportsPickup] = useState(values.supportsPickup);
  const [supportsDelivery, setSupportsDelivery] = useState(values.supportsDelivery);
  const [isOpen, setIsOpen] = useState(values.isOpen);
  const [logoUrl, setLogoUrl] = useState(values.logoUrl);
  const [faviconUrl, setFaviconUrl] = useState(values.faviconUrl);
  const [isUploading, startUploadTransition] = useTransition();
  const [uploadingAsset, setUploadingAsset] = useState<"logo" | "favicon" | null>(null);
  const router = useRouter();

  function uploadAsset(assetType: "logo" | "favicon", file: File) {
    setUploadingAsset(assetType);

    startUploadTransition(async () => {
      const payload = new FormData();
      payload.set("assetType", assetType);
      payload.set("file", file);

      const result = await uploadStoreBrandAssetAction(payload);

      if (result.status === "success") {
        toast.success(result.message);
        const uploadedUrl = typeof result.url === "string" ? result.url : "";

        if (uploadedUrl) {
          if (assetType === "logo") {
            setLogoUrl(uploadedUrl);
          } else {
            setFaviconUrl(uploadedUrl);
          }
        }

        router.refresh();
      } else {
        toast.error(result.message);
      }

      setUploadingAsset(null);
    });
  }

  return (
    <form action={formAction} className="space-y-4">
      <input type="hidden" name="supportsPickup" value={String(supportsPickup)} />
      <input type="hidden" name="supportsDelivery" value={String(supportsDelivery)} />
      <input type="hidden" name="isOpen" value={String(isOpen)} />
      <input type="hidden" name="logoUrl" value={logoUrl} />
      <input type="hidden" name="faviconUrl" value={faviconUrl} />

      <FormSection
        id="loja"
        eyebrow="Loja"
        title="Identidade e atendimento"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Nome da loja"
            name="storeName"
            defaultValue={values.storeName}
            errors={fieldErrors}
          />
          <Field
            label="Nome exibido"
            name="displayName"
            defaultValue={values.displayName}
            errors={fieldErrors}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="WhatsApp da loja"
            name="whatsappNumber"
            defaultValue={values.whatsappNumber}
            errors={fieldErrors}
          />
          <Field
            label="Horario de funcionamento (opcional)"
            name="businessHours"
            defaultValue={values.businessHours}
            errors={fieldErrors}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <AssetUploadField
            label="Logo"
            assetType="logo"
            currentUrl={logoUrl}
            onUpload={uploadAsset}
            isUploading={isUploading && uploadingAsset === "logo"}
            helperText="PNG, JPG, WEBP ou SVG. Esse arquivo fica salvo para esta loja."
            errors={fieldErrors}
          />
          <AssetUploadField
            label="Favicon"
            assetType="favicon"
            currentUrl={faviconUrl}
            onUpload={uploadAsset}
            isUploading={isUploading && uploadingAsset === "favicon"}
            helperText="PNG, SVG ou ICO. Ideal para navegador e atalho da loja."
            errors={fieldErrors}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="institutionalMessage">Mensagem institucional (opcional)</Label>
          <Textarea
            id="institutionalMessage"
            name="institutionalMessage"
            defaultValue={values.institutionalMessage}
            className="min-h-28 rounded-md border-slate-200 bg-white shadow-none focus-visible:border-indigo-300 focus-visible:ring-indigo-100 dark:border-white/10 dark:bg-white/6"
            placeholder="Descreva rapidamente o posicionamento e a proposta da loja."
          />
          <FieldError errors={fieldErrors} name="institutionalMessage" />
        </div>
      </FormSection>

      <FormSection
        id="comunicacao"
        eyebrow="Comunicacao"
        title="WhatsApp e mensagens"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Assinatura das mensagens"
            name="messageSignature"
            defaultValue={values.messageSignature}
            errors={fieldErrors}
          />
          <TextField
            label="Recado no checkout"
            name="checkoutNote"
            defaultValue={values.checkoutNote}
            errors={fieldErrors}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            label="Mensagem padrao de atendimento"
            name="defaultSupportMessage"
            defaultValue={values.defaultSupportMessage}
            errors={fieldErrors}
          />

          <TextField
            label="Mensagem padrao de entrega"
            name="defaultDeliveryMessage"
            defaultValue={values.defaultDeliveryMessage}
            errors={fieldErrors}
          />
        </div>
      </FormSection>

      <FormSection
        id="operacao"
        eyebrow="Operacao"
        title="Regras da operacao"
      >
        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Pedido minimo"
            name="minimumOrderAmount"
            type="number"
            step="0.01"
            defaultValue={values.minimumOrderAmount}
            errors={fieldErrors}
          />
          <Field
            label="Taxa base de entrega"
            name="baseDeliveryFee"
            type="number"
            step="0.01"
            defaultValue={values.baseDeliveryFee}
            errors={fieldErrors}
          />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field
            label="Tempo medio de preparo (min)"
            name="estimatedPrepTimeMinutes"
            type="number"
            defaultValue={values.estimatedPrepTimeMinutes}
            errors={fieldErrors}
          />
          <Field
            label="Raio de entrega (km)"
            name="deliveryRadiusKm"
            type="number"
            step="0.1"
            defaultValue={values.deliveryRadiusKm}
            errors={fieldErrors}
          />
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          <ToggleCard
            title="Loja aberta"
            description="Permite receber novos pedidos imediatamente."
            checked={isOpen}
            onCheckedChange={setIsOpen}
          />
          <ToggleCard
            title="Retirada ativa"
            description="Mantem retirada na loja como opcao no checkout."
            checked={supportsPickup}
            onCheckedChange={setSupportsPickup}
          />
          <ToggleCard
            title="Entrega ativa"
            description="Mantem entrega propria disponivel para o cliente."
            checked={supportsDelivery}
            onCheckedChange={setSupportsDelivery}
          />
        </div>
      </FormSection>

      <ActionSubmitButton
        idleLabel="Salvar configuracoes da loja"
        pendingLabel="Salvando configuracoes..."
        className="w-full"
      />
    </form>
  );
}

function AssetUploadField({
  label,
  assetType,
  currentUrl,
  onUpload,
  isUploading,
  helperText,
  errors,
}: {
  label: string;
  assetType: "logo" | "favicon";
  currentUrl: string;
  onUpload: (assetType: "logo" | "favicon", file: File) => void;
  isUploading: boolean;
  helperText: string;
  errors: Record<string, string[] | undefined> | undefined;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="rounded-md border border-slate-200 bg-white p-3 dark:border-white/10 dark:bg-white/6">
        <div className="flex items-center gap-3">
          <AssetPreview assetType={assetType} currentUrl={currentUrl} />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-medium text-foreground">
              {currentUrl ? `${label} enviada` : `Nenhum ${label.toLowerCase()} enviado`}
            </p>
            <p className="mt-1 text-sm leading-6 text-muted-foreground">{helperText}</p>
          </div>
        </div>

        <input
          ref={inputRef}
          type="file"
          accept={assetType === "logo" ? "image/png,image/jpeg,image/webp,image/svg+xml" : "image/png,image/jpeg,image/webp,image/svg+xml,image/x-icon,.ico"}
          className="hidden"
          onChange={(event) => {
            const file = event.currentTarget.files?.[0];

            if (file) {
              onUpload(assetType, file);
            }

            event.currentTarget.value = "";
          }}
        />

        <div className="mt-3 flex flex-wrap gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={() => inputRef.current?.click()}
            disabled={isUploading}
          >
            {isUploading ? <Loader2 className="size-4 animate-spin" /> : <Upload className="size-4" />}
            {currentUrl ? "Trocar arquivo" : "Enviar arquivo"}
          </Button>

          {currentUrl ? (
            <Button type="button" variant="ghost" asChild>
              <a href={currentUrl} target="_blank" rel="noreferrer">
                Abrir arquivo
              </a>
            </Button>
          ) : null}
        </div>
      </div>
      <FieldError errors={errors} name={assetType === "logo" ? "logoUrl" : "faviconUrl"} />
    </div>
  );
}

function AssetPreview({
  assetType,
  currentUrl,
}: {
  assetType: "logo" | "favicon";
  currentUrl: string;
}) {
  const isFavicon = assetType === "favicon";

  if (currentUrl) {
    return (
      <div
        className={cn(
          "overflow-hidden rounded-md border border-border/70 bg-slate-50 dark:bg-white/4",
          isFavicon ? "size-14 p-2" : "h-14 w-28 p-2",
        )}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={currentUrl}
          alt={assetType === "logo" ? "Logo da loja" : "Favicon da loja"}
          className={cn(
            "h-full w-full object-contain",
            isFavicon ? "rounded-sm" : "",
          )}
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        "flex items-center justify-center rounded-md border border-dashed border-border/70 bg-slate-50 text-muted-foreground dark:bg-white/4",
        isFavicon ? "size-14" : "h-14 w-28",
      )}
    >
      <ImagePlus className="size-4" />
    </div>
  );
}

function FormSection({
  id,
  eyebrow,
  title,
  children,
}: {
  id: string;
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className="space-y-3.5 rounded-lg border border-border/70 bg-slate-50/72 p-3.5 dark:bg-white/3"
    >
      <div className="space-y-2">
        <p className="text-xs font-semibold tracking-[0.2em] text-muted-foreground uppercase">
          {eyebrow}
        </p>
        <h3 className="font-heading text-lg font-semibold tracking-tight text-foreground">
          {title}
        </h3>
      </div>
      {children}
    </section>
  );
}

function Field({
  label,
  name,
  defaultValue,
  errors,
  type = "text",
  step,
  placeholder,
}: {
  label: string;
  name: string;
  defaultValue: string | number;
  errors: Record<string, string[] | undefined> | undefined;
  type?: string;
  step?: string;
  placeholder?: string;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>{label}</Label>
      <Input
        id={name}
        name={name}
        type={type}
        step={step}
        defaultValue={defaultValue}
        className="h-12 rounded-md border-slate-200 bg-white shadow-none focus-visible:border-indigo-300 focus-visible:ring-indigo-100 dark:border-white/10 dark:bg-white/6"
        placeholder={placeholder}
      />
      <FieldError errors={errors} name={name} />
    </div>
  );
}

function TextField({
  label,
  name,
  defaultValue,
  errors,
}: {
  label: string;
  name: string;
  defaultValue: string;
  errors: Record<string, string[] | undefined> | undefined;
}) {
  return (
    <div className="space-y-2">
      <Label htmlFor={name}>{label}</Label>
      <Textarea
        id={name}
        name={name}
        defaultValue={defaultValue}
        className="min-h-24 rounded-md border-slate-200 bg-white shadow-none focus-visible:border-indigo-300 focus-visible:ring-indigo-100 dark:border-white/10 dark:bg-white/6"
      />
      <FieldError errors={errors} name={name} />
    </div>
  );
}

function FieldError({
  errors,
  name,
}: {
  errors: Record<string, string[] | undefined> | undefined;
  name: string;
}) {
  return errors?.[name]?.[0] ? <p className="text-sm text-rose-500">{errors[name]?.[0]}</p> : null;
}

function ToggleCard({
  title,
  description,
  checked,
  onCheckedChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) {
  return (
    <div className="rounded-lg border border-border/70 bg-white px-4 py-4 shadow-none dark:bg-white/6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <p className="font-medium text-foreground">{title}</p>
          <p className="mt-1 text-sm leading-6 text-muted-foreground">{description}</p>
        </div>
        <Switch checked={checked} onCheckedChange={onCheckedChange} />
      </div>
    </div>
  );
}
