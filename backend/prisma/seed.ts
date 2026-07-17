import {
  PrismaClient,
  Role,
  ArticleStatus,
  MenuItemType,
} from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  console.log("Verilənlər bazası təmizlənir...");
  await prisma.commentLike.deleteMany();
  await prisma.comment.deleteMany();
  await prisma.articleTag.deleteMany();
  await prisma.articleVersion.deleteMany();
  await prisma.bookmark.deleteMany();
  await prisma.like.deleteMany();
  await prisma.readingHistory.deleteMany();
  await prisma.article.deleteMany();
  await prisma.tag.deleteMany();
  await prisma.lesson.deleteMany();
  await prisma.enrollment.deleteMany();
  await prisma.certificate.deleteMany();
  await prisma.courseCategory.deleteMany();
  await prisma.course.deleteMany();
  await prisma.menuItem.deleteMany();
  await prisma.menu.deleteMany();
  await prisma.page.deleteMany();
  await prisma.slider.deleteMany();
  await prisma.announcement.deleteMany();
  await prisma.testimonial.deleteMany();
  await prisma.fAQ.deleteMany();
  await prisma.newsletterSubscriber.deleteMany();
  await prisma.setting.deleteMany();
  await prisma.activityLog.deleteMany();
  await prisma.refreshToken.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  const hash = await bcrypt.hash("Admin123!", 12);

  const admin = await prisma.user.create({
    data: {
      email: "admin@edu.az",
      password: hash,
      name: "Sistem Administratoru",
      role: Role.SUPER_ADMIN,
      isVerified: true,
      bio: "Təhsil Portalının əsas administratoru",
    },
  });

  const editor = await prisma.user.create({
    data: {
      email: "editor@edu.az",
      password: await bcrypt.hash("Editor123!", 12),
      name: "Leyla Məmmədova",
      role: Role.EDITOR,
      isVerified: true,
    },
  });

  const teacher = await prisma.user.create({
    data: {
      email: "muellim@edu.az",
      password: await bcrypt.hash("Teacher123!", 12),
      name: "Rəşad Hüseynov",
      role: Role.TEACHER,
      isVerified: true,
      bio: "Riyaziyyat və informatika müəllimi",
    },
  });

  const author = await prisma.user.create({
    data: {
      email: "muellif@edu.az",
      password: await bcrypt.hash("Author123!", 12),
      name: "Nərgiz Əliyeva",
      role: Role.AUTHOR,
      isVerified: true,
    },
  });

  const student = await prisma.user.create({
    data: {
      email: "telebe@edu.az",
      password: await bcrypt.hash("Student123!", 12),
      name: "Orxan Quliyev",
      role: Role.STUDENT,
      isVerified: true,
    },
  });

  const categories = await Promise.all(
    [
      { name: "Təhsil", slug: "tehsil", description: "Ümumi təhsil mövzuları", icon: "book", color: "#2563eb", sortOrder: 1 },
      { name: "Texnologiya", slug: "texnologiya", description: "Rəqəmsal texnologiyalar", icon: "cpu", color: "#7c3aed", sortOrder: 2 },
      { name: "Elmlər", slug: "elmler", description: "Təbiət və dəqiq elmlər", icon: "flask", color: "#059669", sortOrder: 3 },
      { name: "Dil öyrənmə", slug: "dil-oyrenme", description: "Xarici dillər", icon: "language", color: "#ea580c", sortOrder: 4 },
      { name: "Məktəb həyatı", slug: "mekteb-heyati", description: "Şagird və valideynlər üçün", icon: "school", color: "#db2777", sortOrder: 5 },
      { name: "Universitet", slug: "universitet", description: "Ali təhsil", icon: "graduation-cap", color: "#0891b2", sortOrder: 6 },
      { name: "Karyera", slug: "karyera", description: "Peşə seçimi və inkişaf", icon: "briefcase", color: "#4f46e5", sortOrder: 7 },
      { name: "İnnovasiya", slug: "innovasiya", description: "Yeniliklər və startaplar", icon: "lightbulb", color: "#ca8a04", sortOrder: 8 },
    ].map((c) => prisma.category.create({ data: c }))
  );

  const tags = await Promise.all(
    ["STEM", "AI", "Proqramlaşdırma", "İngilis dili", "İmtahan", "Metodika", "Online təhsil", "MOTİVASİYA"].map(
      (name) =>
        prisma.tag.create({
          data: { name, slug: name.toLowerCase().replace(/\s+/g, "-").replace(/ı/g, "i") },
        })
    )
  );

  const articleData = [
    {
      title: "Azərbaycan təhsil sistemində rəqəmsal transformasiya",
      slug: "reqemsal-transformasiya",
      excerpt:
        "Müasir təhsildə texnologiyanın rolu və yerli məktəblərdə tətbiq imkanları haqqında geniş icmal.",
      content: `<p>Azərbaycan Respublikasında təhsil sahəsində rəqəmsal transformasiya sürətlə davam edir. Smart siniflər, elektron dərsliklər və distant təhsil platformaları şagirdlərin öyrənmə təcrübəsini zənginləşdirir.</p><p>Müəllimlər üçün metodik dəstək və peşəkar inkişaf proqramları bu prosesin ayrılmaz hissəsidir. Dövlət siyasəti olaraq məqsəd hər bir şagirdə bərabər imkan yaratmaqdır.</p>`,
      featuredImage:
        "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=800&q=80",
      categoryId: categories[0].id,
      isFeatured: true,
      isTrending: true,
    },
    {
      title: "Süni intellekt sinifdə: imkanlar və risklər",
      slug: "suni-intellekt-sinifde",
      excerpt: "AI alətləri tədris prosesinə necə inteqrasiya oluna bilər?",
      content: `<p>Süni intellekt müəllimlərə fərdi tapşırıqlar hazırlamaq, qiymətləndirməni sürətləndirmək və şagirdlərin marağını artırmaq üçün vasitə ola bilər.</p><p>Eyni zamanda akademik dürüstlük və məlumat məxfiliyi məsələlərinə diqqət yetirmək vacibdir.</p>`,
      featuredImage:
        "https://images.unsplash.com/photo-1677442136019-21780ecad995?w=800&q=80",
      categoryId: categories[1].id,
      isFeatured: true,
    },
    {
      title: "STEM təhsili üçün praktik layihə ideyaları",
      slug: "stem-layihe-ideyalari",
      excerpt: "Riyaziyyat, fizika və informatikanı birləşdirən 5 layihə.",
      content: `<p>STEM yanaşması şagirdlərin analitik düşüncəsini inkişaf etdirir. Robototexnika, 3D modelləşdirmə və ekoloji monitorinq layihələri məktəb laboratoriyalarında asanlıqla həyata keçirilə bilər.</p>`,
      featuredImage:
        "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&q=80",
      categoryId: categories[2].id,
    },
    {
      title: "İngilis dilini effektiv öyrənməyin 7 yolu",
      slug: "ingilis-dili-7-yol",
      excerpt: "Gündəlik praktika və immersiv metodlarla sürətli nəticə.",
      content: `<p>Dil öyrənmək davamlı praktika tələb edir. Podkastlar, film izləmək, danışıq klubları və tətbiqlər prosesi maraqlı edir.</p><p>Hədəf dil mühitində ünsiyyət qurmaq inamı artırır.</p>`,
      featuredImage:
        "https://images.unsplash.com/photo-1546410531-bb4caaa11d34?w=800&q=80",
      categoryId: categories[3].id,
      isPinned: true,
    },
    {
      title: "MİQ hazırlığında vaxtı necə idarə etmək olar",
      slug: "miq-vaxt-idareetme",
      excerpt: "Planlı oxuma strategiyası və stressin azaldılması.",
      content: `<p>Müəllimlərin işə qəbulu imtahanına hazırlıq uzunmüddətli prosesdir. Həftəlik plan, test bankları və təkrar cədvəli uğurun açarıdır.</p>`,
      featuredImage:
        "https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800&q=80",
      categoryId: categories[0].id,
    },
    {
      title: "Məktəbdə kibertəhlükəsizlik əsasları",
      slug: "kibertehlukesizlik",
      excerpt: "Şagirdlər üçün təhlükəsiz internet istifadəsi qaydaları.",
      content: `<p>Şəxsi məlumatların qorunması, fişinq hücumlarından qorunma və sosial şəbəkələrdə davranış qaydaları müasir məktəb proqramının vacib hissəsidir.</p>`,
      featuredImage:
        "https://images.unsplash.com/photo-1563986768609-322da13575f3?w=800&q=80",
      categoryId: categories[1].id,
    },
    {
      title: "Universitetə qəbul: addım-addım bələdçi",
      slug: "universitet-qebul",
      excerpt: "Sənədlər, imtahanlar və müsahibə üçün məsləhətlər.",
      content: `<p>Ali təhsil müəssisəsinə qəbul prosesi tələbələrin gələcək karyerasını formalaşdırır. Düzgün ixtisas seçimi və vaxtında müraciət vacibdir.</p>`,
      featuredImage:
        "https://images.unsplash.com/photo-1427504494785-3a9ca7044be6?w=800&q=80",
      categoryId: categories[5].id,
    },
    {
      title: "Uzaqdan təhsil: müəllim və valideyn təcrübəsi",
      slug: "uzaqdan-tehsil",
      excerpt: "Pandemiyadan sonra qalan dərslər və onların təsiri.",
      content: `<p>Uzaqdan təhsil çeviklik verir, lakin sosial əlaqə və praktik işlərin təşkili üçün hibrid model daha effektiv ola bilər.</p>`,
      featuredImage:
        "https://images.unsplash.com/photo-1588196749597-9ff075ee6b5b?w=800&q=80",
      categoryId: categories[0].id,
    },
    {
      title: "Yaradıcı yazı tədrisi metodları",
      slug: "yaradici-yazi",
      excerpt: "Şagirdlərin ifadə bacarığını inkişaf etdirmək.",
      content: `<p>Essə, hekayə və bloq yazıları vasitəsilə şagirdlər düşüncələrini strukturlaşdırmağı öyrənirlər.</p>`,
      featuredImage:
        "https://images.unsplash.com/photo-1456513080510-7bf3a84b82f8?w=800&q=80",
      categoryId: categories[4].id,
      authorId: author.id,
    },
    {
      title: "Startap dünyasına ilk addım: tələbə təcrübəsi",
      slug: "telebe-startap",
      excerpt: "Kampüs layihələrindən real biznesə keçid.",
      content: `<p>Tələbə startapları innovasiya ekosisteminin əsasını təşkil edir. Mentorluq və qrant proqramları gənc mütəxəssisləri dəstəkləyir.</p>`,
      featuredImage:
        "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&q=80",
      categoryId: categories[7].id,
    },
    {
      title: "Fizika dərsində laboratoriya təhlükəsizliyi",
      slug: "fizika-tehlukesizlik",
      excerpt: "Təcrübə zamanı əsas qaydalar.",
      content: `<p>Düzgün avadanlıq istifadəsi və müəllim nəzarəti təhlükəsiz təcrübə mühitini təmin edir.</p>`,
      featuredImage:
        "https://images.unsplash.com/photo-1532094349884-543bc11b234d?w=800&q=80&sat=-50",
      categoryId: categories[2].id,
      authorId: teacher.id,
    },
    {
      title: "Oxu məktəbi: uşaqlarda erkən literatur sevgisi",
      slug: "oxu-mektebi",
      excerpt: "Ailə və məktəb birgəliyində oxu vərdişi.",
      content: `<p>Müntəzəm oxuma uşaqların söz ehtiyatını artırır və təxəyyülü inkişaf etdirir.</p>`,
      featuredImage:
        "https://images.unsplash.com/photo-1503676260728-1c00da094a0b?w=800&q=80",
      categoryId: categories[4].id,
    },
  ];

  for (const [i, a] of articleData.entries()) {
    const publishedAt = new Date(Date.now() - i * 86400000);
    await prisma.article.create({
      data: {
        title: a.title,
        slug: a.slug,
        excerpt: a.excerpt,
        content: a.content,
        featuredImage: a.featuredImage,
        status: ArticleStatus.PUBLISHED,
        publishedAt,
        readingTime: 4 + (i % 5),
        viewCount: 100 + i * 37,
        likeCount: 5 + i,
        authorId: a.authorId || editor.id,
        categoryId: a.categoryId,
        isFeatured: a.isFeatured ?? false,
        isTrending: a.isTrending ?? false,
        isPinned: a.isPinned ?? false,
        seoTitle: a.title,
        seoDescription: a.excerpt,
        tags: {
          create: [
            { tagId: tags[i % tags.length].id },
            { tagId: tags[(i + 2) % tags.length].id },
          ],
        },
      },
    });
  }

  await prisma.page.createMany({
    data: [
      {
        title: "Haqqımızda",
        slug: "haqqimizda",
        content:
          "<p>EduBlog Azərbaycan müəllimlər, tələbələr və valideynlər üçün keyfiyyətli məzmun platformasıdır.</p>",
        isPublished: true,
        showInMenu: true,
        menuOrder: 1,
        seoTitle: "Haqqımızda | Təhsil Portalı",
      },
      {
        title: "Əlaqə",
        slug: "elaqe",
        content: "<p>Bizimlə əlaqə: info@edu.az, Bakı şəhəri.</p>",
        isPublished: true,
        showInMenu: true,
        menuOrder: 2,
      },
      {
        title: "Məxfilik siyasəti",
        slug: "mexfilik",
        content: "<p>Şəxsi məlumatlarınızın qorunması bizim üçün prioritetdir.</p>",
        isPublished: true,
        menuOrder: 3,
      },
    ],
  });

  const mainMenu = await prisma.menu.create({
    data: { name: "Əsas menyu", slug: "esas" },
  });

  await prisma.menuItem.createMany({
    data: [
      { menuId: mainMenu.id, label: "Ana səhifə", type: MenuItemType.CUSTOM, url: "/", sortOrder: 0 },
      { menuId: mainMenu.id, label: "Məqalələr", type: MenuItemType.CUSTOM, url: "/articles", sortOrder: 1 },
      { menuId: mainMenu.id, label: "Kurslar", type: MenuItemType.CUSTOM, url: "/courses", sortOrder: 2 },
      { menuId: mainMenu.id, label: "Haqqımızda", type: MenuItemType.PAGE, url: "/pages/haqqimizda", sortOrder: 3 },
      { menuId: mainMenu.id, label: "Əlaqə", type: MenuItemType.PAGE, url: "/pages/elaqe", sortOrder: 4 },
    ],
  });

  await prisma.fAQ.createMany({
    data: [
      {
        question: "Platformaya necə qeydiyyatdan keçmək olar?",
        answer: "Sağ üst küncdən Qeydiyyat düyməsinə klikləyin və formanı doldurun.",
        category: "Ümumi",
        sortOrder: 1,
      },
      {
        question: "Məqalə necə dərc edilir?",
        answer: "Müəllif və ya redaktor rolunda məqalə yaradıb statusu Dərc edilmiş seçin.",
        category: "Məzmun",
        sortOrder: 2,
      },
      {
        question: "Kurslara pulsuz qoşulmaq mümkündürmü?",
        answer: "Bəzi dərs modulları pulsuz etiketlənə bilər; kurs səhifəsində qiymət göstərilir.",
        category: "Kurslar",
        sortOrder: 3,
      },
    ],
  });

  await prisma.testimonial.createMany({
    data: [
      {
        name: "Aysel Kərimli",
        role: "Məktəb direktoru",
        content: "Təhsil Portalı müəllimlərimiz üçün əvəzolunmaz resursdur.",
        rating: 5,
        sortOrder: 1,
      },
      {
        name: "Elvin Rəhimov",
        role: "Tələbə",
        content: "Kurslar və məqalələr imtahanlara hazırlıqda çox kömək etdi.",
        rating: 5,
        sortOrder: 2,
      },
    ],
  });

  await prisma.announcement.createMany({
    data: [
      {
        title: "Yeni STEM kursları açıldı",
        content: "Pulsuz qeydiyyat müddəti məhduddur.",
        link: "/courses",
        sortOrder: 1,
        isActive: true,
      },
      {
        title: "Müəllimlər üçün vebinar",
        content: "15 iyul, saat 18:00",
        sortOrder: 2,
        isActive: true,
      },
    ],
  });

  await prisma.slider.createMany({
    data: [
      {
        title: "Təhsil Portalı",
        subtitle: "Bilik üçün etibarlı mənbə",
        image: "/uploads/slider-1.jpg",
        link: "/articles",
        sortOrder: 1,
      },
      {
        title: "Online kurslar",
        subtitle: "Evdən öyrən",
        image: "/uploads/slider-2.jpg",
        link: "/courses",
        sortOrder: 2,
      },
    ],
  });

  const course = await prisma.course.create({
    data: {
      title: "Web proqramlaşdırma əsasları",
      slug: "web-proqramlasdirma",
      description: "HTML, CSS və JavaScript ilə sıfırdan başlayın.",
      level: "Başlanğıc",
      duration: "8 həftə",
      isPublished: true,
      price: 0,
      categories: { create: [{ categoryId: categories[1].id }] },
      lessons: {
        create: [
          {
            title: "Giriş",
            slug: "giris",
            content: "Kursun məqsədi və alətlər",
            sortOrder: 0,
            isFree: true,
          },
          {
            title: "HTML strukturu",
            slug: "html",
            content: "Teq və semantika",
            sortOrder: 1,
            isFree: true,
          },
          {
            title: "CSS stilləri",
            slug: "css",
            content: "Layout və responsivlik",
            sortOrder: 2,
          },
        ],
      },
    },
  });

  await prisma.enrollment.create({
    data: { userId: student.id, courseId: course.id, progress: 33 },
  });

  await prisma.event.createMany({
    data: [
      {
        title: "Riyaziyyat olimpiadası hazırlığı",
        slug: "riyaziyyat-olimpiadasi",
        description: "Şagirdlər üçün pulsuz masterklass və sınaq imtahanı.",
        location: "Bakı, Nəsimi rayonu",
        startDate: new Date(Date.now() + 86400000 * 7),
        isPublished: true,
      },
      {
        title: "Müəllimlər üçün AI seminarı",
        slug: "muellim-ai-seminari",
        description: "Sinifdə süni intellektdən istifadə praktikaları.",
        location: "Onlayn (Zoom)",
        startDate: new Date(Date.now() + 86400000 * 14),
        isPublished: true,
      },
      {
        title: "Kitab festivalı — Təhsil günü",
        slug: "kitab-festivali",
        description: "Yerli müəlliflər və resurs kitabxanası tanıtımı.",
        location: "Milli Kitabxana",
        startDate: new Date(Date.now() + 86400000 * 21),
        isPublished: true,
      },
    ],
  });

  await prisma.setting.createMany({
    data: [
      {
        key: "general",
        value: JSON.stringify({
          siteTitle: "EduAz — Təhsil Dünyası",
          siteEmail: "info@edu.az",
          locale: "az",
          language: "az",
          timezone: "Asia/Baku",
          address: "Bakı, Azərbaycan",
          phone: "+994 12 000 00 00",
          maintenanceMode: false,
        }),
      },
      {
        key: "theme",
        value: JSON.stringify({
          primaryColor: "#0d9488",
          secondaryColor: "#0f766e",
          accentColor: "#f97316",
          fontDisplay: "Fraunces",
          headerStyle: "sticky",
          footerStyle: "full",
          darkModeDefault: "system",
          cardRadius: "1rem",
          animationLevel: "medium",
        }),
      },
      {
        key: "social",
        value: JSON.stringify({
          facebook: "https://facebook.com/eduaz",
          instagram: "https://instagram.com/eduaz",
          youtube: "https://youtube.com/eduaz",
          telegram: "https://t.me/eduaz",
        }),
      },
      {
        key: "smtp",
        value: JSON.stringify({
          host: "smtp.example.com",
          port: 587,
          secure: false,
          from: "noreply@edu.az",
        }),
      },
    ],
  });

  await prisma.newsletterSubscriber.create({
    data: { email: "abune@example.az" },
  });

  await prisma.activityLog.create({
    data: {
      userId: admin.id,
      action: "SEED",
      entity: "Database",
      metadata: JSON.stringify({ message: "İlkin məlumatlar yükləndi" }),
    },
  });

  console.log("Seed tamamlandı.");
  console.log("Admin: admin@edu.az / Admin123!");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
