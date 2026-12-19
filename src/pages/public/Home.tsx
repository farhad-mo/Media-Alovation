import React, {useState} from 'react';
import {Link} from 'react-router-dom';
import {Plane, Phone, Globe, Users, ArrowLeft, ChevronLeft, ChevronRight, CalendarDays, Check, X, Menu, Play} from 'lucide-react';
import './home.css';

const links = [['خانه','#home'],['خدمات','#services'],['نمونه کارها','#work'],['رسانه‌ها','#media'],['شرکای ما','#partners'],['درباره ما','/about'],['تماس با ما','/contact']];
const benefits = ['پشتیبانی حرفه‌ای\nدر تمامی مراحل','تجربه و اعتماد\nدر صنعت هوانوردی','راهکاری تبلیغاتی\nخلاقانه و اثربخش','دسترسی به مخاطبان\nهدف و تخصصی','همکاری با برترین\nرسانه‌ها'];
const channels = ['شبکه‌های اجتماعی','رسانه‌های محیطی','رسانه‌های دیجیتال و آنلاین','رسانه‌های دیجیتال','تلویزیون‌های فرودگاهی'];
const articles = ['آینده تبلیغات در صنعت هوانوردی','رسانه‌های دیجیتال صنعت هوانوردی','رسانه‌های دیجیتال در صنعت','بزرگترین رویدادهای هوانوردی در سال ۲۰۲۶'];
const related = ['چالش‌ها و فرصت‌های بازاریابی هوایی','چالش‌های رسانه‌ها در صنعت هوایی','آینده تبلیغات در صنعت هوانوردی'];
const quotes = ['همکاری با الوویشن تجربه‌ای بی‌نظیر بود.\nحرفه‌ای بودن تیم و پاسخگویی عالی ما را به مشتریانشان تبدیل کرد.','حرفه‌ای بودن تیم و پاسخگویی عالی ما را به مشتریانشان تبدیل کرد.','همکاری با الوویشن تجربه‌ای بی‌نظیر بود.'];
const heroImages = ['/assets/aistudio/hero-from-reference-3072x1116_26321396.jpg','/assets/aistudio/Sunset_Landing_at_the_Terminal_42cf6031.png','/assets/aistudio/Golden_Hour_Airport__Fly_Higher_Together__1__ee764e95.png'];

// The supplied artwork is a sprite sheet for the individual photographic regions.
function Art({box:[x,y,w,h],label,className=''}:{box:number[],label?:string,className?:string}){
  return <span className={'av-art '+className} role={label?'img':undefined} aria-label={label}
    style={{aspectRatio:w+'/'+h, backgroundSize:89800/w+'% '+175100/h+'%',backgroundPosition:100*x/(898-w)+'% '+100*y/(1751-h)+'%'}}/>;
}

function Navigation(){
  return <nav>{links.map(([label,url])=>url.startsWith('#')?<a key={url} href={url}>{label}</a>:<Link key={url} to={url}>{label}</Link>)}</nav>
}

function Arrows({move}:{move:(step:number)=>void}){
  return <>{[-1,1].map(n=><button key={n} className={'av-arrow '+(n===1?'next':'prev')} aria-label={n===1?'بعدی':'قبلی'} onClick={()=>move(n)}>{n===1?<ChevronLeft/>:<ChevronRight/>}</button>)}</>
}
function Dots({count,index,select}:{count:number,index:number,select:(i:number)=>void}){
  return <div className="av-dots" dir="ltr">{Array.from({length:count},(_,i)=><button key={i} aria-label={'نمایش '+(i+1)} aria-pressed={i===index} onClick={()=>select(i)}/>)}</div>
}

export function Home(){
  const [slide,setSlide]=useState(0);
  const [media,setMedia]=useState(0);
  const [review,setReview]=useState(0);
  const [menu,setMenu]=useState(false);
  const [detail,setDetail]=useState<{title:string,box:number[]}>();
  const show=(title:string,box:number[])=>setDetail({title,box});
  const cabin=[46,449,460,200], wing=[536,950,318,164];
  return <main className="av" dir="rtl" id="home">
    <section className="av-hero" style={{backgroundImage:'url("'+heroImages[slide]+'")'}}>
      <header className={menu?'open':''} onClick={()=>menu&&setMenu(false)}>
        <a href="#home"><Art box={[718,12,117,32]} label="ALOVATION"/></a>
        <Navigation/>
        <Link className="av-gold" to="/contact"><Plane/> درخواست مشاوره</Link>
        <button className="av-menu" aria-label="فهرست" aria-expanded={menu} onClick={e=>{e.stopPropagation();setMenu(!menu)}}><Menu/></button>
      </header>
      <div className="av-copy">
        راهکاری هوشمند برای موفقیت در
        <h1>رسانه‌های هوانوردی<span>یک بستر یکپارچه</span></h1>
        <p>ارتباط مؤثر با مخاطبان هدف در بزرگ‌ترین شبکه<br/>صنعت هوانوردی کشور</p>
        <div><a className="av-gold" href="#services">◈ &nbsp; بیشتر بدانید</a>
        <button onClick={()=>show('نمایش معرفی خدمات',cabin)}><Play/> مشاهده ویدئو</button></div>
      </div>
      <button className="av-slide" data-first={slide===0} dir="ltr" onClick={()=>setSlide((slide+1)%3)}>0{slide+1} &nbsp; / 03　03　━━ →</button>
    </section>
    <div className="av-wrap">
      <section className="av-benefits">{benefits.map((b,i)=><div key={b}><Art box={[[750,345,42,38],[590,345,41,38],[430,345,42,38],[270,345,40,38],[108,345,43,38]][i]}/>{b}</div>)}</section>
      <section id="services" className="av-services">
        <div><strong>❖ خدمات ما</strong><h2>راهکارهای جامع تبلیغات هوانوردی</h2>
        <p>از تبلیغات محیطی و دیجیتال تا همکاری‌های رسانه‌ای، ما در کنار شما هستیم تا برندتان را در قلب صنعت هوانوردی بدرخشاند.</p>
        <Link to="/for-advertisers">مشاهده همه خدمات <ArrowLeft/></Link>
        <div className="av-stats">{[Globe,Users,Plane].map((Icon,i)=><div key={i}><Icon/><b dir="ltr">{['100+','500+','100+'][i]}</b>{['فرودگاه اصلی','همکاری رسانه‌ای','پرواز در روز'][i]}</div>)}</div></div>
        <button id="work" className="av-film" aria-label="نمایش معرفی خدمات در صنعت هوانوردی" onClick={()=>show('معرفی خدمات در صنعت هوانوردی',cabin)}><Art box={cabin}/></button>
      </section>
      <section id="media"><h2>رسانه‌های منتخب<small>معتبرترین رسانه‌های صنعت هوانوردی</small></h2>
        <div className="av-channel">{channels.map((_,i)=>{
          const j=(i+media)%channels.length;
          return <Link key={j} to="/marketplace"><Art box={[[693,716,143,73],[537,716,141,73],[381,716,140,73],[225,716,140,73],[68,716,141,73]][j]}/><b>{channels[j]}</b></Link>
        })}<Arrows move={n=>setMedia((media+n+5)%5)}/></div>
        <Dots count={5} index={media} select={setMedia}/>
      </section>
      <section id="partners"><h2>شرکای تجاری ما<small>افتخار همکاری با برجسته‌ترین برندها و مجموعه‌ها</small></h2>
        <Art box={[46,880,807,51]} label="تابان، آتا، آسمان، قشم ایر، ماهان و ایران ایر"/>
      </section>
      <section className="av-about">
        <button className="av-film" aria-label="موفقیت در آسمان با الوویشن" onClick={()=>show('موفقیت در آسمان با الوویشن',wing)}><Art box={wing}/></button>
        <div><Art box={[46,950,307,163]}/><h2>چرا الوویشن؟</h2>
        {['تجربه عمیق در صنعت هوانوردی','راهکارهای نوین و خلاقانه','شبکه گسترده رسانه‌ای','پشتیبانی حرفه‌ای و مداوم'].map(t=><p key={t}><Check/>{t}</p>)}
        <Link className="av-gold" to="/about">➜ &nbsp; بیشتر درباره ما</Link></div>
      </section>
      <section className="av-news">
        <h2>اخبار و مقالات<small>جدیدترین مطالب و اخبار صنعت هوانوردی و تبلیغات</small></h2>
        <button onClick={()=>show('اخبار و مقالات',[47,1178,806,125])}>✦ مشاهده مقالات</button>
        <div>{articles.map((t,i)=>{
          const box=[[657,1178,196,72],[458,1178,184,72],[260,1178,184,72],[47,1178,199,72]][i];
          return <button key={t} onClick={()=>show(t,box)}><Art box={box}/><b>{t}</b><small><CalendarDays/>۱۴۰۴/۰۹/{i===2?'۱۰':'۱۵'}</small></button>
        })}</div>
      </section>
      <section className="av-reviews"><h2>نظرات مشتریان</h2>
        <div><div className="av-related">{related.map((_,i)=>{
          const j=(i+review)%3, box=[723-j*143,1352,129,53];
          return <button key={j} onClick={()=>show(related[j],box)}><Art box={box}/>{related[j]}</button>
        })}</div>
        <blockquote><Art box={[70,1357,68,67]}/>{quotes[review]}<b>دکتر سهراب احمدی</b>مدیر بازاریابی شرکت هواپیمایی ایران‌ایر<Dots count={3} index={review} select={setReview}/></blockquote>
        <Arrows move={n=>setReview((review+n+3)%3)}/></div>
      </section>
      <section className="av-cta"><Art box={[665,1492,169,44]} label="Alovation"/><Art box={[307,1475,355,82]}/><div>برای دریافت مشاوره و همکاری، همین حالا با ما در تماس باشید<Link className="av-gold" to="/contact"><Phone/> تماس با ما</Link></div></section>
    </div>
    <footer><div><Art box={[736,1598,120,31]} label="لینک‌های اجتماعی"/><Navigation/><a href="#home"><Art box={[45,1601,124,32]} label="Alovation"/></a></div>
      <small dir="ltr">© 2026 Alovation. All rights reserved.</small>
    </footer>
    {detail&&<dialog ref={d=>{if(d&&!d.open)d.showModal()}} onClose={()=>setDetail(undefined)} onClick={e=>{if(e.target===e.currentTarget)setDetail(undefined)}}>
      <button aria-label="بستن" onClick={()=>setDetail(undefined)}><X/></button><h2>{detail.title}</h2><Art box={detail.box}/>
    </dialog>}
  </main>
}
