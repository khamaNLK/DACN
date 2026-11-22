package com.dacn.techstore.model;

public class TechNews {
    private String id;
    private String title;
    private String summary;
    private String content;
    private String category; // TIN_CONG_NGHE, DANH_GIA, HUONG_DAN_BUILD_PC, THI_TRUONG
    private String author;
    private String publishedDate;
    private String imageUrl;
    private int viewsCount;

    public TechNews() {}

    public TechNews(String id, String title, String summary, String content, String category, String author, String publishedDate, String imageUrl, int viewsCount) {
        this.id = id;
        this.title = title;
        this.summary = summary;
        this.content = content;
        this.category = category;
        this.author = author;
        this.publishedDate = publishedDate;
        this.imageUrl = imageUrl;
        this.viewsCount = viewsCount;
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getTitle() { return title; }
    public void setTitle(String title) { this.title = title; }

    public String getSummary() { return summary; }
    public void setSummary(String summary) { this.summary = summary; }

    public String getContent() { return content; }
    public void setContent(String content) { this.content = content; }

    public String getCategory() { return category; }
    public void setCategory(String category) { this.category = category; }

    public String getAuthor() { return author; }
    public void setAuthor(String author) { this.author = author; }

    public String getPublishedDate() { return publishedDate; }
    public void setPublishedDate(String publishedDate) { this.publishedDate = publishedDate; }

    public String getImageUrl() { return imageUrl; }
    public void setImageUrl(String imageUrl) { this.imageUrl = imageUrl; }

    public int getViewsCount() { return viewsCount; }
    public void setViewsCount(int viewsCount) { this.viewsCount = viewsCount; }
}
