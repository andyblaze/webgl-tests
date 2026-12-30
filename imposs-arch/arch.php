<?php 
$mainJs = 'js/main.js?r=' . mt_rand();
$view = file_get_contents('view.html');
$view = str_replace('{{mainJs}}', $mainJs, $view);
echo $view;
