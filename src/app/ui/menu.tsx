'use client';

import {
  Check,
  ChevronDown,
  CircleDashed,
  Folder,
  FolderKanban,
  FolderOpen,
  House,
  ListTodo,
  PanelLeft,
  Plus,
  Settings,
  Tag,
  Users,
} from 'lucide-react';
import Link from 'next/link';
import { useParams, usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { useUser } from '@/app/auth/use-user';
import { UserMenu } from './user-menu';
import { getWorkspaces, type Workspace } from '@/app/workspaces/api/workspaces';
import { NewWorkspace } from '@/app/workspaces/new-workspace';
import { getProjects, type Project } from '@/app/projects/api/projects';

type Props = { children: React.ReactNode };

export function Menu({ children }: Props) {
  const { workspaceSlug } = useParams<{ workspaceSlug?: string }>();
  if (!workspaceSlug) return children;
  return <TeamMenu>{children}</TeamMenu>;
}

function MenuLink({ href, children }: { href: string; children: React.ReactNode }) {
  const pathname = usePathname();
  const isIssue = href.startsWith('/issues') && pathname.startsWith(href);

  let className = 'item';
  if (pathname === href || isIssue) className = 'item bg-active font-semibold';

  return <Link href={href} className={className}>{children}</Link>;
}

function TeamMenu({ children }: Props) {
  const pathname = usePathname();
  const { workspaceSlug } = useParams<{ workspaceSlug: string }>();
  const { user, setUser } = useUser();
  const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  const [open, setOpen] = useState(false);
  const [panel, setPanel] = useState(true);

  const team = workspaces.find((item) => item.slug === workspaceSlug);

  const home = `/workspaces/${workspaceSlug}`;
  const projectsPage = `/projects/${workspaceSlug}`;
  const membersPage = `${home}/members`;
  const settingsPage = `${home}/settings`;

  useEffect(() => {
    getWorkspaces()
      .then((data) => setWorkspaces(data))
      .catch(() => setWorkspaces([]));
    getProjects(workspaceSlug)
      .then((data) => setProjects(data.filter((project) => !project.is_archived)))
      .catch(() => setProjects([]));
  }, [workspaceSlug, pathname]);

  if (!user) return <p className="p-10">Загрузка…</p>;

  return (
    <div className="flex h-screen flex-col">
      <header className="flex h-13 shrink-0 items-center border-b border-line bg-panel pr-3">
        <div className={panel ? 'flex h-full w-60 shrink-0 items-center border-r border-line px-3' : 'pl-3'}>
          <button popoverTarget="team-menu" className="item max-w-80 font-semibold">
            <span className="grid size-7 shrink-0 place-items-center rounded-lg bg-ink text-sm text-ground">
              {team?.name[0].toUpperCase()}
            </span>
            <span className="truncate">{team?.name || 'Выбрать команду'}</span>
            <ChevronDown size={16} className="ml-auto shrink-0" />
          </button>
        </div>

        <button
          onClick={() => setPanel(!panel)}
          title={panel ? 'Закрыть панель' : 'Открыть панель'}
          aria-expanded={panel}
          className="icon-button ml-2 text-muted hover:text-ink"
        >
          <PanelLeft size={18} />
        </button>

        <div
          id="team-menu"
          popover="auto"
          onClick={(event) => event.currentTarget.hidePopover()}
          className="menu top-12 left-3"
        >
          <div className="max-h-72 overflow-y-auto">
            {workspaces.map((item) => (
              <Link key={item.id} href={`/workspaces/${item.slug}`} className="item">
                <span className="mr-auto truncate">{item.name}</span>
                {item.slug === workspaceSlug && <Check size={16} className="shrink-0" />}
              </Link>
            ))}
          </div>
          <hr className="my-1.5 border-line" />
          <Link href={settingsPage} className="item">
            <Settings size={16} />
            Настройки команды
          </Link>
          <Link href={membersPage} className="item">
            <Users size={16} />
            Участники команды
          </Link>
          <button onClick={() => setOpen(true)} className="item">
            <Plus size={16} />
            Новая команда
          </button>
        </div>

        <UserMenu user={user} setUser={setUser} />
      </header>

      <div className="flex min-h-0 flex-1">
        {panel && (
          <nav className="flex w-60 shrink-0 flex-col gap-0.5 overflow-y-auto border-r border-line bg-panel p-3">
            <MenuLink href={home}>
              <House size={16} />
              Главная
            </MenuLink>
            <MenuLink href={projectsPage}>
              <FolderKanban size={16} />
              Проекты
            </MenuLink>
            <MenuLink href={membersPage}>
              <Users size={16} />
              Участники команды
            </MenuLink>

            <p className="px-2.5 pt-5 pb-1.5 text-sm text-muted">Все проекты</p>
            {projects.length === 0 && <p className="px-2.5 text-sm">Проектов пока нет</p>}
            {projects.map((project) => (
              <details key={project.id} open={pathname.includes(project.id)} className="group">
                <summary className="item list-none">
                  <Folder size={16} className="shrink-0 group-open:hidden" />
                  <FolderOpen size={16} className="hidden shrink-0 group-open:block" />
                  <span className="truncate">{project.name}</span>
                </summary>
                <div className="ml-4 border-l border-line pl-2">
                  <MenuLink href={`/issues/${workspaceSlug}/${project.id}`}>
                    <ListTodo size={16} />
                    Задачи
                  </MenuLink>
                  <MenuLink href={`/projects/${workspaceSlug}/${project.id}/members`}>
                    <Users size={16} />
                    Участники
                  </MenuLink>
                  <MenuLink href={`/states/${workspaceSlug}/${project.id}`}>
                    <CircleDashed size={16} />
                    Статусы
                  </MenuLink>
                  <MenuLink href={`/labels/${workspaceSlug}/${project.id}`}>
                    <Tag size={16} />
                    Метки
                  </MenuLink>
                  <MenuLink href={`/projects/${workspaceSlug}/${project.id}/settings`}>
                    <Settings size={16} />
                    Настройки
                  </MenuLink>
                </div>
              </details>
            ))}

            <div className="mt-auto">
              <MenuLink href={settingsPage}>
                <Settings size={16} />
                Настройки команды
              </MenuLink>
            </div>
          </nav>
        )}

        <main className="min-w-0 flex-1 overflow-y-auto">{children}</main>
      </div>

      {open && <NewWorkspace close={() => setOpen(false)} />}
    </div>
  );
}
