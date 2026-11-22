package com.dacn.techstore.service;

import com.dacn.techstore.model.TechNews;
import com.dacn.techstore.repository.DataStore;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.List;

@Service
public class TechNewsService {

    @Autowired
    private DataStore dataStore;

    public List<TechNews> getAllNews() {
        return new ArrayList<>(dataStore.getNewsList().values());
    }

    public TechNews getNewsDetail(String id) {
        TechNews n = dataStore.getNewsList().get(id);
        if (n != null) {
            n.setViewsCount(n.getViewsCount() + 1);
        }
        return n;
    }
}
