/**
 * @name XPicVid
 * @id xpicvid_net_source
 * @version 1.0.2
 * @author Gemini_Assistant
 * @description 适配 xpicvid.net 的漫画/图集插件
 */

const source = {
    name: "XPicVid",
    baseUrl: "https://www.xpicvid.net",
    apiUrl: "https://www.xpicvid.net",
};

// 1. 搜索与列表功能 (包含首页和搜索)
async function search(keyword, page) {
    // 构造 URL：如果有关键词走搜索，没有则走首页分页
    const url = keyword 
        ? `${source.baseUrl}/search/${encodeURIComponent(keyword)}/page/${page}/` 
        : `${source.baseUrl}/page/${page}/`;

    const response = await http.get(url, {
        headers: { "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36" }
    });

    const $ = dom.load(response.data);
    const results = [];

    // 解析文章列表 (针对该站 article 标签结构)
    $('article').forEach(item => {
        const titleLink = item.find('.entry-title a');
        const imgTag = item.find('img');
        
        if (titleLink.text()) {
            results.push({
                title: titleLink.text().trim(),
                url: titleLink.attr('href'),
                cover: imgTag.attr('src') || imgTag.attr('data-src')
            });
        }
    });

    return results;
}

// 2. 详情页处理 (获取章节列表)
async function getChapters(comicUrl) {
    // 该站属于图集站，一篇文章即一个章节
    return [{
        name: "查看图集",
        url: comicUrl
    }];
}

// 3. 图片解析逻辑
async function getImages(chapterUrl) {
    const response = await http.get(chapterUrl, {
        headers: { "Referer": source.baseUrl }
    });
    const $ = dom.load(response.data);
    const images = [];

    // 提取正文中的所有图片地址
    $('.entry-content img').forEach(img => {
        let src = img.attr('data-lazy-src') || img.attr('data-src') || img.attr('src');
        
        // 过滤掉无关的小图标（如头像、点赞图标等）
        if (src && !src.includes('avatar') && !src.includes('logo')) {
            // 确保是绝对路径
            if (src.startsWith('//')) src = 'https:' + src;
            
            // 为了防止防盗链，建议返回带 Header 的对象
            images.push({
                url: src,
                headers: { "Referer": source.baseUrl }
            });
        }
    });

    return images;
}

// 4. 导出模块 (Venera 识别的关键)
export default {
    search,
    getChapters,
    getImages
};
