import { Fragment, useState } from "react";
import { ArrowLeft, ArrowUpRight, Expand } from "lucide-react";
import { contacts, projects, type Project } from "./data/portfolio";
import { caseEditorial } from "./data/caseEditorial";
import { WorkImage } from "./WorkImage";
import { WorkLightbox } from "./WorkLightbox";
import { getWorkReturnHref, getWorkReturnLabel, returnToWorkBrowse } from "./workBrowsing";
import { navigatePortfolio, workHref } from "./workRoutes";
import homepageImages from "./data/curatedCovers.json";
import mobileCovers from "./data/mobileCovers.json";

const orderedProjects = [...projects].sort((a, b) => a.priority - b.priority);

export default function WorkDetailPage({ project, categoryLabel }: {
  project: Project;
  categoryLabel: string;
}) {
  const [activeImage, setActiveImage] = useState<{ index: number; trigger: HTMLElement } | null>(null);
  const images = [...new Set([project.cover, ...project.images])];
  const editorial = caseEditorial[project.slug];
  const descriptions = images.map((src, index) => {
    const imageNumber = src.match(/\/(image-\d+)-/)?.[1];
    return (imageNumber && editorial?.images[imageNumber])
      || project.title + "，第 " + (index + 1) + " 张作品";
  });
  const nextProject = orderedProjects[(orderedProjects.findIndex((item) => item.slug === project.slug) + 1) % orderedProjects.length];
  const relatedProjects = orderedProjects.filter((item) =>
    item.categorySlug === project.categorySlug && item.slug !== project.slug && item.slug !== nextProject.slug
  ).slice(0, 2);
  const returnHref = getWorkReturnHref();
  const returnLabel = getWorkReturnLabel();
  const titleParts = project.title.split(/(（[^（）]{1,8}）)/g);

  const dismissLightbox = () => {
    activeImage?.trigger.focus({ preventScroll: true });
    setActiveImage(null);
  };

  return (
    <article className="work-detail-page visual-case-page" id="work-detail" aria-labelledby="case-title">
      <header className="visual-case-header">
        <div className="case-toolbar">
          <a className="case-return" href={returnHref} onClick={returnToWorkBrowse}>
            <ArrowLeft size={16} aria-hidden="true" />{returnLabel}
          </a>
          <button className="case-zoom" type="button" aria-haspopup="dialog" onClick={(event) => {
            setActiveImage({ index: 0, trigger: event.currentTarget });
          }}>
            <Expand size={16} aria-hidden="true" />查看大图
          </button>
        </div>
        <h1 id="case-title" tabIndex={-1}>
          {titleParts.map((part, index) => index % 2
            ? <span className="case-title-group" key={index}>{part}</span>
            : part)}
        </h1>
        <div className="visual-case-byline">
          <span className="case-category">{categoryLabel}</span>
          <span>{contacts.name} · {contacts.role}</span>
          {project.year && <span>{project.year}</span>}
          <span>{images.length} 张作品</span>
        </div>
      </header>

      <section className="visual-case-gallery" aria-label="作品图集">
        {images.map((src, index) => (
          <Fragment key={src}>
            <figure>
              <WorkImage
                src={src}
                alt={descriptions[index]}
                loading={index === 0 ? "eager" : "lazy"}
                sizes="(max-width: 700px) 100vw, min(1440px, calc(100vw - 30px))"
                onOpen={(trigger) => setActiveImage({ index, trigger })}
              />
              <span className="case-image-expand" aria-hidden="true"><Expand size={17} /></span>
            </figure>
            {index === 0 && editorial?.context && (
              <section className="case-context" aria-labelledby="case-context-title">
                <h2 id="case-context-title">项目概览</h2>
                <div className="case-context-copy">
                  {editorial.scope && <p className="case-context-scope">{editorial.scope}</p>}
                  <p>{editorial.context}</p>
                </div>
              </section>
            )}
          </Fragment>
        ))}
      </section>

      <section className="visual-case-notes" aria-labelledby="case-notes-title">
        <h2 id="case-notes-title">关于项目</h2>
        <div className="case-notes-copy">
          <p className="visual-case-summary">{project.summary}</p>
          <p>{project.description}</p>
          {project.detailSections.map((section) => (
            <section key={section.title}><h3>{section.title}</h3><p>{section.body}</p></section>
          ))}
          <a className="case-contact" href={"mailto:" + contacts.email}>聊聊你的项目 <ArrowUpRight size={16} aria-hidden="true" /></a>
        </div>
      </section>

      <nav className="case-related" aria-labelledby="case-related-title">
        <div className="case-related-header">
          <h2 id="case-related-title">继续浏览</h2>
          <a className="case-return" href={returnHref} onClick={returnToWorkBrowse}>
            <ArrowLeft size={16} aria-hidden="true" />{returnLabel}
          </a>
        </div>
        <ul className="case-related-grid">
          <li><CaseProjectLink project={nextProject} isNext /></li>
          {relatedProjects.map((item) => <li key={item.slug}><CaseProjectLink project={item} /></li>)}
        </ul>
      </nav>

      {activeImage && (
        <WorkLightbox
          images={images}
          descriptions={descriptions}
          title={project.title}
          initialIndex={activeImage.index}
          onDismiss={dismissLightbox}
        />
      )}
    </article>
  );
}

function CaseProjectLink({ project, isNext }: { project: Project; isNext?: boolean }) {
  const cover = homepageImages[project.slug as keyof typeof homepageImages];
  const delivery = mobileCovers[project.slug as keyof typeof mobileCovers];

  return (
    <a className="case-related-link" href={workHref(project.slug)} rel={isNext ? "next" : undefined} onClick={navigatePortfolio}>
      <div className="case-related-cover">
        <img
          src={delivery?.src ?? cover?.src ?? project.cover}
          srcSet={delivery ? `${delivery.smallSrc} 480w, ${delivery.src} 960w` : undefined}
          sizes="(max-width: 700px) calc(100vw - 30px), min(480px, 33vw)"
          width={cover?.width}
          height={cover?.height}
          loading="lazy"
          decoding="async"
          alt=""
        />
      </div>
      <div className="case-related-meta">
        <div>
          <span>{isNext ? "下一个项目" : project.category}</span>
          <h3>{project.title}</h3>
        </div>
        <ArrowUpRight size={18} aria-hidden="true" />
      </div>
    </a>
  );
}
