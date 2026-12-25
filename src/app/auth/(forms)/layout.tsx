import { ThemeButton } from '@/app/theme/theme-button';
import { StateIcon } from '@/app/ui/state-icon';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <main className="grid min-h-screen grid-cols-[1fr_1.1fr]">
      <section className="flex flex-col px-[6vw] py-8">
        <header className="flex items-center justify-between">
          <p className="text-lg font-semibold">Задачник</p>
          <ThemeButton />
        </header>
        <div className="my-auto w-full max-w-[400px] py-8">{children}</div>
      </section>

      <section aria-hidden="true" className="flex flex-col justify-center bg-[#151514] px-[4vw] text-[22px] text-[#f0efec]">
        <p className="task"><StateIcon group="backlog" />Собрать фотографии учителей</p>
        <p className="task"><StateIcon group="backlog" />Придумать страницу новостей</p>
        <p className="task"><StateIcon group="unstarted" />Загрузить расписание на январь</p>
        <p className="task"><StateIcon group="unstarted" />Согласовать тексты с директором</p>
        <p className="task"><StateIcon group="started" />Сверстать главную страницу</p>
        <p className="task"><StateIcon group="started" />Форма записи в первый класс</p>
        <p className="task"><StateIcon group="completed" />Выбрать шрифты и цвета</p>
      </section>
    </main>
  );
}
