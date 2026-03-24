const source = {
  name: "XPicVid",
  id: "xpicvid_net",
  baseUrl: "https://www.xpicvid.net",
  version: "1.0.0"
};

/**
 * 搜索和发现页逻辑
 */
async function search(keyword, page) {
  // 搜索 URL 结构，如果 keyword 为空则访问首页
  const url = keyword 
    ? `${source.baseUrl}/search/${keyword}/page/${page}/` 
    : `${source.baseUrl}/page/${page}/`;
    
  const resp = await http.get(url);
  const $ = dom.load(resp.data);
  const list = [];

  // 该站点的列表容器通常在 article 或 div.post-inner
  $('article').forEach(item => {
    list.push({
      title: item.find('.entry-title a').text().trim(),
      url: item.find('.entry-title a').attr('href'),
      cover: item.find('img').attr('src')
    });
  });

  return list;
}

/**
 * 获取详情（该站点通常直接在文章页展示所有图片）
 */
async function getChapters(comicUrl) {
  // 对于此类图集网站，通常将整篇文章作为一个“章节”
  return [{
    name: "Full Gallery",
    url: comicUrl
  }];
}

/**
 * 提取高清图片地址
 */
async function getImages(chapterUrl) {
  const resp = await http.get(chapterUrl);
  const $ = dom.load(resp.data);
  const images = [];

  // 该网站图片通常在 .entry-content 中
  // 寻找所有 <a> 标签链接到 .jpg/.png 的图片，或者直接找 img
  $('.entry-content img').forEach(img => {
    let src = img.attr('src');
    // 排除掉一些小的缩略图或表情（可选）
    if (src && !src.includes('avatar')) {
      images.push(src);
    }
  });

  return images;
}