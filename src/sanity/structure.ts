import { CogIcon } from "@sanity/icons/Cog";
import { HomeIcon } from "@sanity/icons/Home";
import { ProjectsIcon } from "@sanity/icons/Projects";
import { SparklesIcon } from "@sanity/icons/Sparkles";
import { TagIcon } from "@sanity/icons/Tag";
import { UserIcon } from "@sanity/icons/User";
import { UsersIcon } from "@sanity/icons/Users";
import { orderableDocumentListDeskItem } from "@sanity/orderable-document-list";
import type { ComponentType } from "react";
import type { StructureBuilder, StructureResolver } from "sanity/structure";

/** A sidebar entry that opens the one document of a singleton type. */
const singleton = (S: StructureBuilder, type: string, title: string, icon: ComponentType) =>
  S.listItem()
    .id(type)
    .title(title)
    .icon(icon)
    .child(S.document().schemaType(type).documentId(type).title(title));

/** The admin sidebar, in Vietnamese and in the order the owner uses it. */
export const structure: StructureResolver = (S, context) =>
  S.list()
    .title("Nội dung")
    .items([
      singleton(S, "homePage", "Trang chủ", HomeIcon),
      orderableDocumentListDeskItem({ type: "project", title: "Dự án", icon: ProjectsIcon, S, context }),
      orderableDocumentListDeskItem({ type: "category", title: "Danh mục", icon: TagIcon, S, context }),
      S.documentTypeListItem("client").title("Khách hàng").icon(UsersIcon),
      S.divider(),
      singleton(S, "aboutPage", "About", UserIcon),
      singleton(S, "playgroundPage", "Playground", SparklesIcon),
      S.divider(),
      singleton(S, "settings", "Cài đặt chung", CogIcon),
    ]);
