<?xml version="1.0" encoding="UTF-8"?>
<xsl:stylesheet
  version="1.0"
  xmlns:xsl="http://www.w3.org/1999/XSL/Transform"
  xmlns:s="http://www.sitemaps.org/schemas/sitemap/0.9"
>

<xsl:output method="html" encoding="UTF-8" indent="yes"/>

<xsl:template match="/">

<html>
<head>
  <title>XML Sitemap</title>
  <style>
    body {
      font-family: Arial, sans-serif;
      color: #333;
      margin: 20px;
    }
    h1 {
      font-size: 20px;
      margin-bottom: 10px;
    }
    table {
      border-collapse: collapse;
      width: 100%;
      margin-top: 15px;
    }
    th, td {
      border: 1px solid #ddd;
      padding: 8px;
      font-size: 13px;
    }
    th {
      background-color: #f5f5f5;
      text-align: left;
    }
    tr:nth-child(even) {
      background-color: #fafafa;
    }
    a {
      color: #0070f3;
      text-decoration: none;
    }
    .meta {
      font-size: 12px;
      color: #666;
    }
  </style>
</head>

<body>

<xsl:choose>

  <!-- Sitemap index -->
  <xsl:when test="s:sitemapindex">
    <h1>Sitemap Index</h1>
    <div class="meta">
      Total sitemaps:
      <xsl:value-of select="count(s:sitemapindex/s:sitemap)"/>
    </div>

    <table>
      <thead>
        <tr>
          <th>Location</th>
          <th>Last Modified</th>
        </tr>
      </thead>
      <tbody>
        <xsl:for-each select="s:sitemapindex/s:sitemap">
          <tr>
            <td>
              <a href="{s:loc}">
                <xsl:value-of select="s:loc"/>
              </a>
            </td>
            <td>
              <xsl:value-of select="s:lastmod"/>
            </td>
          </tr>
        </xsl:for-each>
      </tbody>
    </table>
  </xsl:when>

  <!-- URL set -->
  <xsl:when test="s:urlset">
    <h1>URL Sitemap</h1>
    <div class="meta">
      Total URLs:
      <xsl:value-of select="count(s:urlset/s:url)"/>
    </div>

    <table>
      <thead>
        <tr>
          <th>URL</th>
          <th>Last Modified</th>
        </tr>
      </thead>
      <tbody>
        <xsl:for-each select="s:urlset/s:url">
          <tr>
            <td>
              <a href="{s:loc}">
                <xsl:value-of select="s:loc"/>
              </a>
            </td>
            <td>
              <xsl:value-of select="s:lastmod"/>
            </td>
          </tr>
        </xsl:for-each>
      </tbody>
    </table>
  </xsl:when>

</xsl:choose>

</body>
</html>

</xsl:template>

</xsl:stylesheet>
