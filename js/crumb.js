// The path above a problem: list › grade › chapter › lesson. Shared by both problem pages.
(function () {
  'use strict';

  // Fills `box` with links down to the lesson; returns the lesson's chapter.
  window.fillCrumb = function (box, lessonId) {
    const lang = I18n.lang;
    const grade = Curriculum.find((g) => g.chapters.some((c) => c.lessons.some((l) => l.id === lessonId)));
    const chapter = grade.chapters.find((c) => c.lessons.some((l) => l.id === lessonId));
    const link = (textContent, href) => Object.assign(document.createElement('a'), { textContent, href });
    const here = document.createElement('b');
    here.textContent = chapter.lessons.find((l) => l.id === lessonId)[lang];
    box.replaceChildren(
      link(I18n.t('catalog.link'), 'problems.html'),
      link(grade[lang], `problems.html#${grade.id}`),
      link(chapter[lang], `problems.html#${chapter.id}`),
      here,
    );
    return chapter;
  };
})();
