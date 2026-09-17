"use client";

import type { IMenuItem } from "@/components/Menu";
import type { FC } from "react";

import { useRef } from "react";
import { IconBraces, IconFileTypeCsv, IconUpload, IconUser } from "@tabler/icons-react";

import { useExportCSV, useExportJSON } from "@/api/exportData";
import { useImportData } from "@/api/importData";
import { Card } from "@/components/Card";
import { Menu } from "@/components/Menu";
import { notify } from "@/utils/notify";

export const AccountDataCard: FC = () => {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const exportCSV = useExportCSV();
  const exportJSON = useExportJSON();
  const importData = useImportData();

  const handleMenuItemSelect = async (item: IMenuItem) => {
    switch (item.id) {
      case "export_csv":
        try {
          await exportCSV.mutateAsync();
        } catch {
          notify({
            type: "error",
            data: "Failed to export CSV. Please try again.",
          });
        }
        break;

      case "export_json":
        try {
          await exportJSON.mutateAsync();
        } catch {
          notify({
            type: "error",
            data: "Failed to export JSON. Please try again.",
          });
        }
        break;

      case "import":
        fileInputRef.current?.click();
        break;

      default:
        break;
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];

    if (!file) return;

    e.target.value = "";

    try {
      await importData.mutateAsync(file);
      notify({
        type: "success",
        data: "Sessions imported successfully.",
      });
    } catch {
      notify({
        type: "error",
        data: "Failed to import file. Make sure it is a valid Keydown JSON export.",
      });
    }
  };

  const renderControl = (item: IMenuItem) => {
    const isPending =
      (item.id === "export_csv" && exportCSV.isPending) ||
      (item.id === "export_json" && exportJSON.isPending) ||
      (item.id === "import" && importData.isPending);

    if (isPending) return <span className="loading loading-spinner loading-xs" />;

    return null;
  };

  return (
    <Card icon={IconUser} title="Account Data">
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        className="hidden"
        onChange={handleImport}
      />

      <Menu
        items={MENU_ITEMS}
        onSelect={handleMenuItemSelect}
        renderControl={renderControl}
      />
    </Card>
  );
};

const MENU_ITEMS: IMenuItem[] = [
  {
    id: "export_csv",
    label: "Export CSV",
    icon: IconFileTypeCsv,
  },
  {
    id: "export_json",
    label: "Export JSON",
    icon: IconBraces,
  },
  {
    id: "import",
    label: "Import sessions",
    icon: IconUpload,
  },
];
