.class Lapp/guanxiang/offline/MainActivity$1;
.super Landroid/webkit/WebViewClient;
.source "MainActivity.java"


# annotations
.annotation system Ldalvik/annotation/EnclosingMethod;
    value = Lapp/guanxiang/offline/MainActivity;->onCreate(Landroid/os/Bundle;)V
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x0
    name = null
.end annotation


# instance fields
.field final synthetic this$0:Lapp/guanxiang/offline/MainActivity;


# direct methods
.method constructor <init>(Lapp/guanxiang/offline/MainActivity;)V
    .locals 0

    .line 40
    iput-object p1, p0, Lapp/guanxiang/offline/MainActivity$1;->this$0:Lapp/guanxiang/offline/MainActivity;

    invoke-direct {p0}, Landroid/webkit/WebViewClient;-><init>()V

    return-void
.end method


# virtual methods
.method public shouldInterceptRequest(Landroid/webkit/WebView;Landroid/webkit/WebResourceRequest;)Landroid/webkit/WebResourceResponse;
    .locals 3

    .line 54
    const-string p1, "UTF-8"

    invoke-interface {p2}, Landroid/webkit/WebResourceRequest;->getUrl()Landroid/net/Uri;

    move-result-object p2

    invoke-virtual {p2}, Landroid/net/Uri;->toString()Ljava/lang/String;

    move-result-object p2

    const-string v0, "https://appassets.androidplatform.net/index.html"

    invoke-virtual {v0, p2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1
    if-eqz v1, :check_script
    const-string v2, "index.html"
    const-string v0, "text/html"
    goto :open_asset

    :check_script
    const-string v0, "https://appassets[.]androidplatform[.]net/ziwei/([a-z-]+|pdf-positions/[0-9]{1,2}-[0-9]{1,3}|readings/[0-9]{4}-[0-9]{2})[.]js"
    invoke-virtual {p2, v0}, Ljava/lang/String;->matches(Ljava/lang/String;)Z
    move-result v1
    if-nez v1, :script_path
    const/4 p1, 0x0
    return-object p1

    :script_path
    const-string v0, "https://appassets.androidplatform.net/"
    invoke-virtual {v0}, Ljava/lang/String;->length()I
    move-result v1
    invoke-virtual {p2, v1}, Ljava/lang/String;->substring(I)Ljava/lang/String;
    move-result-object v2
    const-string v0, "application/javascript"

    :open_asset
    :try_start_0
    new-instance p2, Landroid/webkit/WebResourceResponse;
    iget-object v1, p0, Lapp/guanxiang/offline/MainActivity$1;->this$0:Lapp/guanxiang/offline/MainActivity;
    invoke-virtual {v1}, Lapp/guanxiang/offline/MainActivity;->getAssets()Landroid/content/res/AssetManager;
    move-result-object v1
    invoke-virtual {v1, v2}, Landroid/content/res/AssetManager;->open(Ljava/lang/String;)Ljava/io/InputStream;
    move-result-object v1

    invoke-direct {p2, v0, p1, v1}, Landroid/webkit/WebResourceResponse;-><init>(Ljava/lang/String;Ljava/lang/String;Ljava/io/InputStream;)V
    :try_end_0
    .catch Ljava/io/IOException; {:try_start_0 .. :try_end_0} :catch_0

    return-object p2

    .line 61
    :catch_0
    const-string p2, "\u65e0\u6cd5\u52a0\u8f7d\u672c\u5730\u9875\u9762\u3002"

    sget-object v0, Ljava/nio/charset/StandardCharsets;->UTF_8:Ljava/nio/charset/Charset;

    invoke-virtual {p2, v0}, Ljava/lang/String;->getBytes(Ljava/nio/charset/Charset;)[B

    move-result-object p2

    .line 62
    new-instance v0, Landroid/webkit/WebResourceResponse;

    .line 63
    new-instance v1, Ljava/io/ByteArrayInputStream;

    invoke-direct {v1, p2}, Ljava/io/ByteArrayInputStream;-><init>([B)V

    .line 62
    const-string p2, "text/plain"

    invoke-direct {v0, p2, p1, v1}, Landroid/webkit/WebResourceResponse;-><init>(Ljava/lang/String;Ljava/lang/String;Ljava/io/InputStream;)V

    return-object v0
.end method

.method public shouldOverrideUrlLoading(Landroid/webkit/WebView;Landroid/webkit/WebResourceRequest;)Z
    .locals 0

    .line 48
    invoke-interface {p2}, Landroid/webkit/WebResourceRequest;->getUrl()Landroid/net/Uri;

    move-result-object p1

    invoke-virtual {p1}, Landroid/net/Uri;->toString()Ljava/lang/String;

    move-result-object p1

    const-string p2, "https://appassets.androidplatform.net/index.html"

    invoke-virtual {p2, p1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p1

    xor-int/lit8 p1, p1, 0x1

    return p1
.end method

.method public shouldOverrideUrlLoading(Landroid/webkit/WebView;Ljava/lang/String;)Z
    .locals 0

    .line 43
    const-string p1, "https://appassets.androidplatform.net/index.html"

    invoke-virtual {p1, p2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p1

    xor-int/lit8 p1, p1, 0x1

    return p1
.end method
